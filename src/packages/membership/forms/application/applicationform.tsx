import { FormEvent, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Row from "react-bootstrap/Row";
import { apiFetch } from "../../../../functions/apifetch";
import useTenant from "../../../tenant/context/usetenant";
import useUser from "../../../auth/context/useuser";
import { ApplicationFormProps, UpdateApplicationRequest } from "../../membership.types";

const ApplicationForm = ({ application, onSuccess }: ApplicationFormProps) => {
  const { tenant } = useTenant();
  const { token } = useUser();
  const [validated, setValidated] = useState(false);
  const [name, setName] = useState(application.name);
  const [description, setDescription] = useState(application.description);
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setValidated(true);
    if (event.currentTarget.checkValidity() === false) {
      return;
    }

    try {
      await apiFetch<unknown, UpdateApplicationRequest>(
        process.env.REACT_APP_MEMBERSHIP_API,
        `api.php/application/${application.id}`,
        { method: "PUT", body: { name, description }, tenant, token },
      );
      setError(undefined);
      onSuccess?.(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update the application");
    }
  };

  return (
    <Form noValidate validated={validated} onSubmit={handleSubmit}>
      <Row className="mb-3">
        <Form.Group>
          <Form.Label>Name</Form.Label>
          <InputGroup hasValidation>
            <Form.Control
              type="text"
              placeholder="application name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="application-name"
            />
            <Form.Control.Feedback type="invalid">The application name is required.</Form.Control.Feedback>
          </InputGroup>
        </Form.Group>
        <Form.Group>
          <Form.Label>Description</Form.Label>
          <InputGroup hasValidation>
            <Form.Control
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              autoComplete="application-description"
            />
            <Form.Control.Feedback type="invalid">Please enter a description.</Form.Control.Feedback>
          </InputGroup>
        </Form.Group>
      </Row>
      {error && <div className="text-danger mb-2">{error}</div>}
      <Button type="submit">Update</Button>
    </Form>
  );
};

export default ApplicationForm;
