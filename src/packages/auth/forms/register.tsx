import React, { useState, FormEvent } from "react";
import {
  Form,
  Button,
  InputGroup,
  Row,
  Col,
  Alert,
} from "react-bootstrap";
import { useAuth } from "../../auth/context/useauth";
import { Eye } from "react-bootstrap-icons";
import { useTranslation } from "react-i18next";
import { RegisterFormProps } from "../types/auth.types";
import { hasAuthErrors } from "../context/autherrors";

const RegisterForm = ({ language, onSuccess }: RegisterFormProps) => {
  const [validated, setValidated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [seePassword, setSeePassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register } = useAuth();
  const { t } = useTranslation();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;

    event.preventDefault();
    event.stopPropagation();

    // Clear any previous errors
    setError(null);

    // Client-side validation
    const validationErrors: string[] = [];
    
    if (!firstName.trim()) {
      validationErrors.push("First name is required.");
    }
    
    // Last name is optional (some places use a single name in first name)
    
    if (password !== confirm) {
      validationErrors.push("Passwords do not match.");
    }
    
    if (validationErrors.length > 0) {
      setError(validationErrors.join(' '));
      setValidated(true);
      return;
    }

    if (form.checkValidity() === false) {
      console.log("Form is invalid, please check the fields and try again.");
      setValidated(true);
      return;
    }

    register(email, password, confirm, firstName, lastName, language)
      .then((result) => {
        if (!result) {
          return;
        }
        // Handle errors in result.errors format
        if (hasAuthErrors(result)) {
          setError(result.errors.map((err) => err.message ?? "").join(' '));
          return;
        }
        if (result && onSuccess) {
          onSuccess(true);
        }
      })
      .catch((error: unknown) => {
        setError(error instanceof Error ? error.message : String(error) || 'An error occurred during registration');
        return;
      });
    setValidated(true);
  };

  return (
    <Form noValidate validated={validated} onSubmit={handleSubmit}>
      {error && (
        <Alert variant="danger">
          {t("registerForm.error")}: {error}
        </Alert>
      )}
      <Row className="mb-3">
        <Col md={6}>
          <Form.Group>
            <Form.Label>{t("registerForm.firstNameLabel")}</Form.Label>
            <Form.Control
              type="text"
              placeholder={t("registerForm.firstNamePlaceholder")}
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
              isInvalid={validated && !firstName.trim()}
            />
            <Form.Control.Feedback type="invalid">
              {t("registerForm.firstNameValidation")}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group>
            <Form.Label>{t("registerForm.lastNameLabel")}</Form.Label>
            <Form.Control
              type="text"
              placeholder={t("registerForm.lastNamePlaceholder")}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
            />
            <Form.Control.Feedback type="invalid">
              {t("registerForm.lastNameValidation")}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={12}>
          <Form.Text className="text-muted">
            {t("registerForm.nameHelp")}
          </Form.Text>
        </Col>
      </Row>
      <Row className="mb-3">
        <Form.Group>
          <Form.Label>{t("registerForm.emailLabel")}</Form.Label>
          <InputGroup hasValidation>
            <Form.Control
              type="email"
              placeholder={t("registerForm.emailPlaceholder")}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <Form.Control.Feedback type="invalid">
              {t("registerForm.emailValidation")}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>
        <Form.Group>
          <Form.Label>{t("registerForm.passwordLabel")}</Form.Label>
          <InputGroup hasValidation>
            <Form.Control
              type={seePassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              isInvalid={validated && password !== confirm}
            />
            <Button onClick={() => setSeePassword(!seePassword)}>
              <Eye />
            </Button>
            <Form.Control.Feedback type="invalid">
              {t("registerForm.passwordValidation")}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>
        <Form.Group>
          <Form.Label>{t("registerForm.confirmPasswordLabel")}</Form.Label>
          <InputGroup hasValidation>
            <Form.Control
              type={seePassword ? "text" : "password"}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="confirm-password"
              isInvalid={validated && password !== confirm}
            />
            <Form.Control.Feedback type="invalid">
              {t("registerForm.confirmPasswordValidation")}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>
      </Row>
      <Button type="submit">{t("registerForm.submitButton")}</Button>
    </Form>
  );
};

export default RegisterForm;
