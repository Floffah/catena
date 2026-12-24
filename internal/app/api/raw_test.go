package api

import (
	"bytes"
	"crypto/rand"
	"crypto/rsa"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/clerk/clerk-sdk-go/v2"
	"github.com/clerk/clerk-sdk-go/v2/jwks"
	"github.com/floffah/catena/internal/pkg/auth"
	"github.com/floffah/catena/internal/pkg/db"
	"github.com/floffah/catena/internal/pkg/gitstore"
	"github.com/gin-gonic/gin"
	"github.com/go-jose/go-jose/v3"
	"github.com/go-jose/go-jose/v3/jwt"
	"github.com/google/uuid"
	"github.com/pashagolub/pgxmock/v5"
	"github.com/zeebo/assert"
)

func TestRawRepositoryImage(t *testing.T) {
	gin.SetMode(gin.TestMode)
	now := time.Now()
	ownerID := uuid.New()
	owner := testUser(ownerID, "floffah", "Floffah", "", now, now)
	repository := testRepository(uuid.New(), ownerID, "catena", nil, db.RepositoryVisibilityPublic, "main", now, now)
	store := gitstore.NewStore(t.TempDir(), requireGit(t))
	assert.Nil(t, store.CreateRepo(repository))
	worktree := populateRepositoryTree(t, store.GetRepoPath(repository))
	image := []byte{0x89, 'P', 'N', 'G', 0x00, 0xff}
	assert.Nil(t, os.WriteFile(filepath.Join(worktree, "logo.png"), image, 0600))
	runRepositoryTestGit(t, worktree, "add", "logo.png")
	runRepositoryTestGit(t, worktree, "commit", "-m", "Add image")
	runRepositoryTestGit(t, worktree, "push", "origin", "main")

	key, err := rsa.GenerateKey(rand.Reader, 2048)
	assert.Nil(t, err)
	keyID := uuid.NewString()
	publicKey := jose.JSONWebKey{Key: &key.PublicKey, KeyID: keyID, Algorithm: string(jose.RS256)}
	jwksServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(jose.JSONWebKeySet{Keys: []jose.JSONWebKey{publicKey}})
	}))
	defer jwksServer.Close()
	service := &auth.Service{
		ClerkJwks: jwks.NewClient(&clerk.ClientConfig{BackendConfig: clerk.BackendConfig{URL: &jwksServer.URL}}),
	}

	const origin = "https://oncatena.com"
	sessionToken := func(t *testing.T, authorizedParty string) string {
		t.Helper()
		signer, err := jose.NewSigner(jose.SigningKey{Algorithm: jose.RS256, Key: key}, (&jose.SignerOptions{}).WithHeader("kid", keyID))
		assert.Nil(t, err)
		token, err := jwt.Signed(signer).Claims(jwt.Claims{
			Issuer: "https://clerk.oncatena.com", Subject: owner.ClerkUserID,
			Expiry: jwt.NewNumericDate(now.Add(time.Minute)),
		}).Claims(map[string]any{"sid": "sess_test", "azp": authorizedParty}).CompactSerialize()
		assert.Nil(t, err)
		return token
	}

	const rawURL = "/raw/floffah/catena/file?path=logo.png"
	for _, tt := range []struct {
		name, url, authorizedParty string
		private                    bool
		want                       int
	}{
		{name: "public image", url: rawURL, want: http.StatusOK},
		{name: "private image without cookie", url: rawURL, private: true, want: http.StatusNotFound},
		{name: "private image with cookie", url: rawURL, private: true, authorizedParty: origin, want: http.StatusOK},
		{name: "private image with untrusted origin", url: rawURL, private: true, authorizedParty: "https://other.oncatena.com", want: http.StatusNotFound},
		{name: "product API still requires bearer auth", url: "/v1/repositories/floffah/catena/file?path=logo.png", private: true, authorizedParty: origin, want: http.StatusUnauthorized},
		{name: "non-image path", url: "/raw/floffah/catena/file?path=README.md", want: http.StatusNotFound},
	} {
		t.Run(tt.name, func(t *testing.T) {
			mock, err := pgxmock.NewPool()
			assert.Nil(t, err)
			defer mock.Close()

			repo := repository
			if tt.private {
				repo.Visibility = db.RepositoryVisibilityPrivate
			}
			if !strings.HasSuffix(tt.url, "README.md") {
				expectRepositoryByOwnerAndName(mock, owner.Name, repo.Name, repo)
			}
			router := NewRouter(ServerDeps{
				DB: mock, Auth: testAuthProvider{user: owner}, Git: store,
				RawSessionAuth: service.SessionCookieMiddleware([]string{origin}),
			})
			request := httptest.NewRequest(http.MethodGet, tt.url, nil)
			if tt.authorizedParty != "" {
				request.AddCookie(&http.Cookie{Name: "__session", Value: sessionToken(t, tt.authorizedParty)})
			}
			response := httptest.NewRecorder()
			router.ServeHTTP(response, request)

			assert.Equal(t, response.Code, tt.want)
			assert.Nil(t, mock.ExpectationsWereMet())
			if tt.want == http.StatusOK {
				assert.That(t, bytes.Equal(response.Body.Bytes(), image))
				assert.Equal(t, response.Header().Get("Content-Type"), "image/png")
				assert.Equal(t, response.Header().Get("Cache-Control"), "private, no-store")
				assert.That(t, strings.HasPrefix(response.Header().Get("Content-Security-Policy"), "sandbox"))
			}
		})
	}
}
