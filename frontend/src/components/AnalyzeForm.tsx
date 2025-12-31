import { useState } from "react";
import {
  Button,
  NumberInput,
  Paper,
  Stack,
  Textarea,
  TextInput,
  Text,
  Group,
} from "@mantine/core";
import type { AnalyzePersonPayload } from "../shared/types";

export type AnalyzeFormProps = {
  onSubmit?: (values: AnalyzePersonPayload) => Promise<void> | void;
  disabled?: boolean;
};

export function AnalyzeForm({ onSubmit, disabled }: AnalyzeFormProps) {
  const [values, setValues] = useState<AnalyzePersonPayload>({
    name: "",
    age: "",
    description: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof AnalyzePersonPayload, string>>
  >({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors: Partial<Record<keyof AnalyzePersonPayload, string>> = {};
    if (!values.name.trim()) nextErrors.name = "Name is required";
    if (values.age === "" || Number.isNaN(Number(values.age))) {
      nextErrors.age = "Age is required";
    } else if (Number(values.age) <= 0) {
      nextErrors.age = "Age must be greater than 0";
    }
    if (!values.description.trim())
      nextErrors.description = "Description is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate() || disabled) return;
    try {
      setLoading(true);
      await onSubmit?.({
        name: values.name.trim(),
        age: values.age,
        description: values.description.trim(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper
      withBorder
      shadow="sm"
      p="lg"
      radius="md"
      component="form"
      onSubmit={handleSubmit}
      style={{
        pointerEvents: disabled ? "none" : "all",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <Stack gap="md">
        <div>
          <Group justify="space-between" mb={4}>
            <Text size="sm" fw={600}>
              Name
            </Text>
            {errors.name && (
              <Text size="xs" c="red.6">
                {errors.name}
              </Text>
            )}
          </Group>
          <TextInput
            placeholder="John Doe"
            value={values.name}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, name: e.target.value }))
            }
            error={errors.name}
            required
          />
        </div>

        <div>
          <Group justify="space-between" mb={4}>
            <Text size="sm" fw={600}>
              Age
            </Text>
            {errors.age && (
              <Text size="xs" c="red.6">
                {errors.age}
              </Text>
            )}
          </Group>
          <NumberInput
            placeholder="30"
            value={values.age}
            min={1}
            onChange={(val) =>
              setValues((prev) => ({ ...prev, age: String(val) }))
            }
            error={errors.age}
            required
          />
        </div>

        <div>
          <Group justify="space-between" mb={4}>
            <Text size="sm" fw={600}>
              Description
            </Text>
            {errors.description && (
              <Text size="xs" c="red.6">
                {errors.description}
              </Text>
            )}
          </Group>
          <Textarea
            placeholder="Short bio or notes"
            minRows={3}
            value={values.description}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, description: e.target.value }))
            }
            error={errors.description}
            required
          />
        </div>

        <Button type="submit" loading={loading} radius="md" disabled={disabled}>
          Submit
        </Button>
      </Stack>
    </Paper>
  );
}

export default AnalyzeForm;
