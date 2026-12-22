"use client";

import { useEffect, useState, type FormEvent } from "react";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import type { Lead } from "@/components/dashboard/recent-leads";

type LeadFormProps = {
  lead?: Lead | null;
  onSuccess: () => void;
  onCancel: () => void;
};

type FormErrors = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  message?: string;
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  message: "",
};

export default function LeadForm({
  lead = null,
  onSuccess,
  onCancel,
}: LeadFormProps) {
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name,
        email: lead.email,
        phone: lead.phone || "",
        company: lead.company || "",
        message: lead.message || "",
      });
    } else {
      setFormData(emptyForm);
    }

    setErrors({});
    setServerError("");
  }, [lead]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
  }

  function validateForm() {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "Name must be 100 characters or fewer";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Please enter a valid email address";
    } else if (formData.email.trim().length > 255) {
      newErrors.email = "Email must be 255 characters or fewer";
    }

    if (formData.phone.length > 30) {
      newErrors.phone = "Phone must be 30 characters or fewer";
    }

    if (formData.company.length > 150) {
      newErrors.company = "Company must be 150 characters or fewer";
    }

    if (formData.message.length > 5000) {
      newErrors.message = "Message must be 5000 characters or fewer";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const url = lead
        ? `/api/leads/${lead.id}`
        : "/api/leads";

      const response = await fetch(url, {
        method: lead ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          company: formData.company.trim(),
          message: formData.message.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          setErrors(result.errors);
        }

        throw new Error(
          result.message ||
            `Failed to ${lead ? "update" : "create"} lead.`
        );
      }

      onSuccess();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {serverError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <Input
        label="Full Name"
        name="name"
        placeholder="John Smith"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        required
      />

      <Input
        label="Email Address"
        name="email"
        type="email"
        placeholder="john@example.com"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        required
      />

      <Input
        label="Phone Number"
        name="phone"
        type="tel"
        placeholder="+1 234 567 890"
        value={formData.phone}
        onChange={handleChange}
        error={errors.phone}
      />

      <Input
        label="Company"
        name="company"
        placeholder="Company name"
        value={formData.company}
        onChange={handleChange}
        error={errors.company}
      />

      <div>
        <label
          htmlFor="message"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Message
        </label>

        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={5000}
          placeholder="Tell us about the lead's requirements..."
          value={formData.message}
          onChange={handleChange}
          className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        {errors.message && (
          <p className="mt-1 text-xs text-red-600">
            {errors.message}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={submitting}>
          {submitting
            ? "Saving..."
            : lead
              ? "Update Lead"
              : "Create Lead"}
        </Button>
      </div>
    </form>
  );
}
