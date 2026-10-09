import { Braces, Link2 } from "lucide-react";
import { useState } from "react";
import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Button, FieldFooter, TextField } from "@/shared/ui/reusablecomponent";
import {
  RCS_LIMITS,
  RCS_VARIABLE_TOKEN,
  toVariableMediaUrl,
  validateMediaUrl,
  validateVariableMediaUrl,
} from "@/entities/rcs-template";
import styles from "../RcsTemplateEditor.module.scss";

export interface MediaUrlInputProps {
  /** `url`: a full http(s) link. `variable`: link with [variables]; https:// is added. */
  variant: "url" | "variable";
  busy?: boolean;
  onSubmit: (url: string) => void;
}

/** URL entry for "Upload from URL" and "Variable Media URL" (warcs rules). The "Use URL" button sits inside the field. */
export function MediaUrlInput({ variant, busy, onSubmit }: MediaUrlInputProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const isVariable = variant === "variable";

  const submit = () => {
    const problem = isVariable
      ? validateVariableMediaUrl(value)
      : validateMediaUrl(value);
    setError(problem ?? undefined);
    if (problem) return false;
    onSubmit(isVariable ? toVariableMediaUrl(value) : value.trim());
    return true;
  };

  return (
    <div className={styles.urlInput}>
      <p className={styles.fieldHint}>
        {isVariable ? T.mediaSource.variableHelp : T.mediaSource.urlHelp}
      </p>
      <TextField
        label={
          isVariable ? T.mediaSource.variableLabel : T.mediaSource.urlLabel
        }
        placeholder={
          isVariable
            ? T.mediaSource.variablePlaceholder
            : T.mediaSource.urlPlaceholder
        }
        leftIcon={
          isVariable ? (
            <span className={styles.urlPrefix}>
              {T.mediaSource.httpsPrefix}
            </span>
          ) : (
            <Link2 size={14} />
          )
        }
        value={value}
        onChange={(v) => {
          setValue(v);
          setError(undefined);
        }}
        maxLength={RCS_LIMITS.mediaUrl}
        error={error}
        action={{
          label: T.mediaSource.use,
          variant: "primary",
          onClick: submit,
          disabled: busy || !value.trim(),
        }}
      />
      <FieldFooter count={value.length} max={RCS_LIMITS.mediaUrl}>
        {isVariable && (
          <Button
            variant="outline"
            size="xs"
            icon={<Braces size={12} />}
            onClick={() => setValue((v) => `${v}${RCS_VARIABLE_TOKEN}`)}
          >
            {T.addVariable}
          </Button>
        )}
      </FieldFooter>
    </div>
  );
}
