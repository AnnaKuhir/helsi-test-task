import { useState, useMemo, useRef, useEffect } from "react";
import { Form, FormSpy } from "react-final-form";
import {
  DOCUMENT_TYPES,
  SEX_OPTIONS,
  CONTACT_METHODS,
} from "../constants/options";
import { DATE_MASK, PHONE_MASK, UNZR_MASK } from "../constants/masks";
import { INFO } from "../constants/errors";
import {
  validateName,
  required,
  requiredSelect,
  validateRnokpp,
  validateBirthDate,
  requiredDate,
  validatePhone,
  validateEmail,
  validateSecret,
  validateUnzr,
  validateDocNumber,
  validateForm,
} from "../services/validation";
import { sanitizeFormData } from "../services/sanitize";
import { loadDraft, saveDraft, clearDraft } from "../services/formPersist";
import { toIso } from "../services/helpers";
import FormField from "./FormField";
import ToggleField from "./ToggleField";

const DEFAULTS = { documentType: "passport_book" };

export default function PersonaForm() {
  const [submittedData, setSubmittedData] = useState(null);
  const resultRef = useRef(null);
  const initialValues = useMemo(() => ({ ...DEFAULTS, ...loadDraft() }), []);

  useEffect(() => {
    if (submittedData && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [submittedData]);

  const onSubmit = (values) => {
    const { noPatronymic: _, noRnokpp: __, ...data } = values;
    const safe = sanitizeFormData(data);
    safe.birthDate = toIso(safe.birthDate);
    safe.issueDate = toIso(safe.issueDate);
    safe.expiryDate = toIso(safe.expiryDate);
    clearDraft();
    setSubmittedData(safe);
  };

  return (
    <div className="page">
      <Form
        onSubmit={onSubmit}
        validate={validateForm}
        initialValues={initialValues}
        render={({ handleSubmit, values, form }) => {
          const noPatronymic = !!values.noPatronymic;
          const noRnokpp = !!values.noRnokpp;
          const contactMethod = values.contactMethod || "";
          const documentType = values.documentType || "";
          const isPhoneRequired = contactMethod === "phone";
          const isEmailRequired = contactMethod === "email";

          return (
            <form onSubmit={handleSubmit} noValidate>
              <FormSpy
                subscription={{ values: true }}
                onChange={({ values }) => saveDraft(values)}
              />

              {/* patient data section */}
              <section className="section">
                <h2>Дані пацієнта</h2>

                <div className="row three-col">
                  <FormField
                    name="lastName"
                    label="Прізвище*"
                    validate={validateName}
                    maxLength={50}
                  />
                  <FormField
                    name="firstName"
                    label="Ім'я*"
                    validate={validateName}
                    maxLength={50}
                  />
                  <ToggleField
                    name="patronymic"
                    toggleName="noPatronymic"
                    label="По батькові*"
                    validate={validateName}
                    maxLength={50}
                    disabled={noPatronymic}
                    infoMessage={INFO.NO_PATRONYMIC}
                    placeholderText="Немає по батькові"
                    form={form}
                  />
                </div>

                <div className="row three-col">
                  <ToggleField
                    name="rnokpp"
                    toggleName="noRnokpp"
                    label="РНОКПП (ІПН)*"
                    validate={validateRnokpp}
                    maxLength={10}
                    disabled={noRnokpp}
                    infoMessage={INFO.NO_RNOKPP}
                    placeholderText="Немає РНОКПП (ІПН)"
                    form={form}
                  />
                  <FormField
                    name="birthDate"
                    label="Дата народження*"
                    validate={validateBirthDate}
                    mask={DATE_MASK}
                    placeholder="31.12.1971"
                  />
                  <FormField
                    name="sex"
                    label="Стать*"
                    validate={requiredSelect}
                    component="select"
                  >
                    {SEX_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </FormField>
                </div>

                <div className="row two-col">
                  <FormField
                    name="birthCountry"
                    label="Країна народження*"
                    validate={required}
                    maxLength={100}
                  />
                  <FormField
                    name="birthCity"
                    label="Місце народження*"
                    validate={required}
                    maxLength={100}
                  />
                </div>

                <div className="row two-col">
                  <FormField
                    name="contactMethod"
                    label="Бажаний спосіб зв'язку із пацієнтом"
                    component="select"
                  >
                    {CONTACT_METHODS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </FormField>
                  <FormField
                    name="secretWord"
                    label="Секретне слово (не менше 6 символів)*"
                    validate={validateSecret}
                    maxLength={50}
                  />
                </div>

                <div className="row two-col">
                  <FormField
                    name="phone"
                    label={
                      isPhoneRequired
                        ? "Контактний номер телефону*"
                        : "Контактний номер телефону"
                    }
                    validate={(v) => validatePhone(v, isPhoneRequired)}
                    mask={PHONE_MASK}
                    placeholder="+38 (___) ___-__-__"
                  />
                  <FormField
                    name="email"
                    label={
                      isEmailRequired
                        ? "Адреса електронної пошти*"
                        : "Адреса електронної пошти"
                    }
                    validate={(v) => validateEmail(v, isEmailRequired)}
                    placeholder="example@example.com"
                    maxLength={100}
                  />
                </div>
              </section>

              {/* document section */}
              <section className="section">
                <h2>Документ, що посвідчує особу</h2>

                <div className="row two-col">
                  <FormField
                    name="documentType"
                    label="Тип документу*"
                    validate={requiredSelect}
                    component="select"
                  >
                    {DOCUMENT_TYPES.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </FormField>
                  <FormField
                    name="docNumber"
                    label="Серія (за наявності), номер*"
                    validate={(v) => validateDocNumber(v, documentType)}
                    maxLength={20}
                  />
                </div>

                <div className="row two-col">
                  <FormField
                    name="issueDate"
                    label="Коли видано*"
                    validate={requiredDate}
                    mask={DATE_MASK}
                    placeholder="31.12.1971"
                  />
                  <FormField
                    name="expiryDate"
                    label="Діє до"
                    mask={DATE_MASK}
                    placeholder="31.12.1971"
                  />
                </div>

                <div className="row two-col">
                  <FormField
                    name="issuedBy"
                    label="Ким видано*"
                    validate={required}
                    component="textarea"
                    maxLength={250}
                  />
                  <div>
                    <FormField
                      name="unzr"
                      label="Запис № (УНЗР)"
                      validate={validateUnzr}
                      mask={UNZR_MASK}
                      placeholder="РРРРММДД-XXXXX"
                    />
                    <span className="hint">
                      Вкажіть унікальний номер запису в Демографічному реєстрі
                      (Запис №)
                    </span>
                  </div>
                </div>
              </section>

              <div className="submit-row">
                <button type="submit" className="submit-btn">
                  Створити персону
                </button>
              </div>
            </form>
          );
        }}
      />

      {submittedData && (
        <section ref={resultRef} className="section">
          <h2>Результат</h2>
          <pre className="json-output">
            {JSON.stringify(submittedData, null, 2)}
          </pre>
        </section>
      )}
    </div>
  );
}
