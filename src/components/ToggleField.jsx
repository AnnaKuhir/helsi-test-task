import { Field } from 'react-final-form';
import FormField from './FormField';

export default function ToggleField({ name, toggleName, label, validate, maxLength, disabled, infoMessage, placeholderText, form }) {
  return (
    <div className="field-with-toggle">
      <FormField
        name={name}
        label={label}
        validate={disabled ? undefined : validate}
        maxLength={maxLength}
        disabled={disabled}
        infoMessage={disabled ? infoMessage : undefined}
      />
      <div className="toggle-row">
        <Field name={toggleName} type="checkbox">
          {({ input }) => (
            <label className="toggle-label">
              <input
                {...input}
                type="checkbox"
                className="toggle-input"
                onChange={(e) => {
                  input.onChange(e);
                  form.change(name, e.target.checked ? placeholderText : '');
                }}
              />
              <span className="toggle-switch" />
            </label>
          )}
        </Field>
      </div>
    </div>
  );
}
