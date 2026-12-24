package api

import (
	"errors"
	"log"
	"net/http"
	"path"
	"strconv"
	"strings"

	"github.com/floffah/catena/internal/pkg/gitstore"
	"github.com/gin-gonic/gin"
)

const maxRawImageMiB = 5

var rawImageTypes = map[string]string{
	".avif": "image/avif",
	".bmp":  "image/bmp",
	".gif":  "image/gif",
	".ico":  "image/x-icon",
	".jpeg": "image/jpeg",
	".jpg":  "image/jpeg",
	".png":  "image/png",
	".svg":  "image/svg+xml",
	".webp": "image/webp",
}

func (s *Server) serveRawImage(c *gin.Context) {
	c.Header("Cache-Control", "private, no-store")
	c.Header("Cross-Origin-Resource-Policy", "same-origin")
	c.Header("Content-Security-Policy", "sandbox; default-src 'none'; style-src 'unsafe-inline'")
	c.Header("X-Content-Type-Options", "nosniff")

	filePath := strings.TrimSpace(c.Query("path"))
	contentType := rawImageTypes[strings.ToLower(path.Ext(filePath))]
	if contentType == "" {
		c.Status(http.StatusNotFound)
		return
	}

	repository, accessErr := s.getAccessibleRepository(c, c.Param("owner"), c.Param("repository"))
	if accessErr != nil {
		if accessErr.Status == http.StatusInternalServerError {
			c.Status(accessErr.Status)
		} else {
			c.Status(http.StatusNotFound)
		}
		return
	}

	ctx := c.Request.Context()
	file, err := s.git.GetFileMetadata(ctx, repository, strings.TrimSpace(c.Query("ref")), filePath)
	if err != nil {
		switch {
		case errors.Is(err, gitstore.ErrFileNotFound),
			errors.Is(err, gitstore.ErrInvalidPath), errors.Is(err, gitstore.ErrInvalidRef):
			c.Status(http.StatusNotFound)
		default:
			c.Status(http.StatusInternalServerError)
		}
		return
	}
	if file.Size > maxRawImageMiB*1024*1024 {
		c.String(http.StatusForbidden, "File exceeds the %d MiB raw image limit.", maxRawImageMiB)
		return
	}

	c.Header("Content-Type", contentType)
	c.Header("Content-Length", strconv.FormatInt(file.Size, 10))
	if err := s.git.StreamFile(ctx, repository, file, c.Writer); err != nil {
		if !c.Writer.Written() {
			c.Header("Content-Type", "")
			c.Header("Content-Length", "")
			_ = c.Error(err)
			c.Status(http.StatusInternalServerError)
		} else if ctx.Err() == nil {
			// The declared length lets clients detect a truncated image.
			log.Printf("raw image stream failed for blob %s: %v", file.OID, err)
		}
	}
}
