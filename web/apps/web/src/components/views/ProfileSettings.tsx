"use client";

import { IconExternalLink } from "@tabler/icons-react";
import { z } from "zod";

import UserProfileDialogButton from "@/components/UserProfileDialogButton";
import { useAppForm } from "@/hooks/useAppForm";
import useUser from "@/hooks/useUser";
import { $api } from "@/lib/api";
import { Button } from "@catena/ui/components/Button";
import { Field, FieldError, FieldLabel } from "@catena/ui/components/Field";
import { Input } from "@catena/ui/components/Input";

const formSchema = z.object({
    displayName: z.string().min(1, "Display name is required"),
    description: z.string(),
});

export default function ProfileSettings() {
    const user = useUser();

    const updateUserMutation = $api.useMutation("patch", "/v1/user");

    const form = useAppForm({
        defaultValues: {
            displayName: user?.displayName || "",
            description: user?.description || "",
        },
        validators: {
            onSubmit: formSchema,
        },
        onSubmit: async ({ value }) => {
            await updateUserMutation.mutateAsync({
                body: value,
            });
        },
    });

    return (
        <main className="flex flex-1">
            <form
                className="flex w-full max-w-lg flex-1 flex-col gap-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.handleSubmit();
                }}
            >
                <div>
                    <h2 className="text-xl font-bold">My Profile</h2>
                    <p className="text-sm text-muted-foreground">
                        Update the Catena-owned parts of your public profile.
                        Account details are managed through Clerk.
                    </p>
                </div>

                <form.AppField name="displayName">
                    {(field) => <field.InputField label="Display Name" />}
                </form.AppField>

                <form.AppField name="description">
                    {(field) => <field.TextareaField label="Bio" />}
                </form.AppField>

                <Field>
                    <FieldLabel>Username</FieldLabel>
                    <div className="flex items-center gap-2">
                        <Input disabled className="flex-1" value={user.name} />
                        <Button variant="outline" asChild>
                            <UserProfileDialogButton>
                                <IconExternalLink className="size-4" />
                                Edit
                            </UserProfileDialogButton>
                        </Button>
                    </div>
                </Field>

                <Field>
                    <FieldLabel>Email</FieldLabel>
                    <div className="flex items-center gap-2">
                        <Input
                            disabled
                            className="flex-1"
                            value={user.email || "Not provided"}
                        />
                        <Button variant="outline" asChild>
                            <UserProfileDialogButton>
                                <IconExternalLink className="size-4" />
                                Edit
                            </UserProfileDialogButton>
                        </Button>
                    </div>
                </Field>

                <div className="flex items-center gap-2">
                    {updateUserMutation.error && (
                        <FieldError>
                            {updateUserMutation.error.error ||
                                "An error occurred while updating your profile."}
                        </FieldError>
                    )}
                    {updateUserMutation.isSuccess && (
                        <p className="text-sm text-success">
                            Profile updated successfully!
                        </p>
                    )}

                    <Button
                        className="ml-auto"
                        type="submit"
                        disabled={updateUserMutation.isPending}
                    >
                        Save Changes
                    </Button>
                </div>
            </form>
        </main>
    );
}
