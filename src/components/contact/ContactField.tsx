"use client";

import { useId } from "react";
import {
 Controller,
 type Control,
 type FieldPath,
 type FieldValues,
 type UseFormTrigger,
} from "react-hook-form";

type ContactFieldProps<TValues extends FieldValues> = {
 control: Control<TValues>;
 trigger: UseFormTrigger<TValues>;
 name: FieldPath<TValues>;
 label: string;
 kind: "text" | "tel" | "email" | "select" | "textarea" | "file";
 options?: string[];
 accept?: string;
 autoComplete?: string;
 placeholder?: string;
 description?: string;
 required?: boolean;
};

const controlClass =
 "w-full border-0 border-b border-[#2E2E2E]/50 bg-transparent px-0 py-2.5 text-base leading-6 text-[#2E2E2E] outline-none transition-colors placeholder:text-[#777] focus:border-[#2E2E2E] focus:ring-0 sm:text-lg";

export default function ContactField<TValues extends FieldValues>({
 control,
 trigger,
 name,
 label,
 kind,
 options = [],
 accept,
 autoComplete,
 placeholder,
 description,
 required = true,
}: ContactFieldProps<TValues>) {
 const generatedId = useId();
 const id = `contact-field-${generatedId}`;
 const descriptionId = description ? `${id}-description` : undefined;

 return (
  <Controller
   control={control}
   name={name}
   render={({ field, fieldState }) => {
    const errorId = fieldState.error ? `${id}-error` : undefined;
    const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;
    const errorMessage = fieldState.error?.message;

    return (
     <div className="space-y-1">
      <label htmlFor={id} className="block text-base font-medium text-[#2E2E2E] sm:text-lg">
       {label}
       {required && <span aria-hidden="true"> *</span>}
      </label>

      {kind === "select" ? (
       <select
        id={id}
        name={field.name}
        ref={field.ref}
        value={typeof field.value === "string" ? field.value : ""}
        onBlur={field.onBlur}
        onChange={(event) => field.onChange(event.target.value)}
        aria-invalid={Boolean(fieldState.error)}
        aria-describedby={describedBy}
        aria-required={required}
         autoComplete={autoComplete}
        className={`${controlClass} cursor-pointer`}
       >
        <option value="" disabled>
         Select an option
        </option>
        {options.map((option) => (
         <option key={option} value={option}>
          {option}
         </option>
        ))}
       </select>
      ) : kind === "textarea" ? (
       <textarea
        id={id}
        name={field.name}
        ref={field.ref}
        value={typeof field.value === "string" ? field.value : ""}
        onBlur={field.onBlur}
        onChange={(event) => field.onChange(event.target.value)}
        aria-invalid={Boolean(fieldState.error)}
        aria-describedby={describedBy}
        aria-required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        rows={3}
        className={`${controlClass} min-h-20 resize-y`}
       />
      ) : kind === "file" ? (
       <input
        id={id}
        name={field.name}
        ref={field.ref}
        type="file"
        accept={accept}
        onBlur={field.onBlur}
        onChange={(event) => {
         field.onChange(event.target.files ?? undefined);
         void trigger(name);
        }}
        aria-invalid={Boolean(fieldState.error)}
        aria-describedby={describedBy}
        aria-required={required}
        autoComplete={autoComplete}
        className={`${controlClass} file:mr-3 file:border-0 file:bg-transparent file:text-base file:text-[#2E2E2E]`}
       />
      ) : (
       <input
        id={id}
        name={field.name}
        ref={field.ref}
        type={kind}
        value={typeof field.value === "string" ? field.value : ""}
        onBlur={field.onBlur}
        onChange={(event) => field.onChange(event.target.value)}
        aria-invalid={Boolean(fieldState.error)}
        aria-describedby={describedBy}
        aria-required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={controlClass}
       />
      )}

      {description && (
       <p id={descriptionId} className="text-base leading-6 text-[#666]">
        {description}
       </p>
      )}
      {errorMessage && (
       <p id={errorId} role="alert" className="text-base leading-5 text-red-700">
        {errorMessage}
       </p>
      )}
     </div>
    );
   }}
  />
 );
}
