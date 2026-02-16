import { Field } from 'react-final-form';
import { IMaskInput } from 'react-imask';
import { sanitizeInput } from '../services/sanitize';
import { InfoIcon } from './InfoIcon';

export default function FormField({ name, label, validate, component = 'input', mask, placeholder, maxLength, disabled, children, infoMessage }) {
  return (
    <Field name={name} validate={validate}>
      {({ input, meta }) => {
        const hasValidationError = meta.error && meta.touched && !infoMessage;
        return (
          <div className="field">
            <label htmlFor={name}>{label}</label>
            <div className="field-control">
              {component === 'select' ? (
                <select {...input} id={name} disabled={disabled}>{children}</select>
              ) : component === 'textarea' ? (
                <textarea {...input} id={name} placeholder={placeholder} maxLength={maxLength} disabled={disabled}
                  onChange={(e) => input.onChange(sanitizeInput(e.target.value))} />
              ) : mask ? (
                <IMaskInput
                  {...mask}
                  value={input.value}
                  onAccept={(value) => input.onChange(value)}
                  onBlur={input.onBlur}
                  onFocus={input.onFocus}
                  id={name}
                  placeholder={placeholder}
                  autoComplete="off"
                  disabled={disabled}
                />
              ) : (
                <input {...input} id={name} type="text" placeholder={placeholder} maxLength={maxLength} disabled={disabled} autoComplete="off"
                  onChange={(e) => input.onChange(sanitizeInput(e.target.value))} />
              )}
              {hasValidationError && <InfoIcon className="field-error-icon" />}
            </div>
            <div className="field-message">
              {hasValidationError && <span className="error">{meta.error}</span>}
              {infoMessage && <span className="info">{infoMessage}</span>}
            </div>
          </div>
        );
      }}
    </Field>
  );
}
