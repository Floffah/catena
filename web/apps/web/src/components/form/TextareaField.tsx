"use client";

import { useStore } from "@tanstack/react-form";
import { useId } from "react";

import { useFieldContext } from "@/hooks/useAppForm";
import { Field, FieldError, FieldLabel } from "@catena/ui/components/Field";
import { Textarea } from "@catena/ui/components/Textarea";

interface TextareaFieldProps {
    label: string;
}

export default function TextareaField({ label }: TextareaFieldProps) {
    const id = useId();
    const field = useFieldContext<string>();

    const errors = useStore(field.store, (state) => state.meta.errors);

    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Textarea
                id={id}
                className={errors.length > 0 ? "border-destructive" : ""}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
            />
            {errors.length > 0 && (
                <FieldError>
                    {errors.map((e) => e.message ?? String(e))}
                </FieldError>
            )}
        </Field>
    );
}
