"use client";

import { useStore } from "@tanstack/react-form";
import { useId } from "react";

import { useFieldContext } from "@/hooks/useAppForm";
import { Field, FieldError, FieldLabel } from "@catena/ui/components/Field";
import { Input } from "@catena/ui/components/Input";

interface InputFieldProps {
    label: string;
}

export default function InputField({ label }: InputFieldProps) {
    const id = useId();
    const field = useFieldContext<string>();

    const errors = useStore(field.store, (state) => state.meta.errors);

    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Input
                id={id}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={errors.length > 0 ? "border-destructive" : ""}
            />
            {errors.length > 0 && (
                <FieldError>
                    {errors.map((e) => e.message ?? String(e))}
                </FieldError>
            )}
        </Field>
    );
}
