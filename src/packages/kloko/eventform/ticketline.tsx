import { ReactNode } from "react";
import { Button, Form } from "react-bootstrap";
import { Plus, Trash } from "react-bootstrap-icons";
import { KlokoTicketType } from "../kloko.types";

type TicketLinesProps = {
  header: string;
  lines: KlokoTicketType[];
  setLines: (lines: KlokoTicketType[]) => void;
  FormText?: ReactNode;
};

const TicketLines = ({ header, lines, setLines, FormText }: TicketLinesProps) => {
  const updateLine = (index: number, changes: Partial<KlokoTicketType>) =>
    setLines(lines.map((line, i) => (i === index ? { ...line, ...changes } : line)));

  return (
    <div className="mt-3">
      <div className="d-flex justify-content-between align-items-center">
        <h4 className="text-muted">{header}</h4>

        <Button
          variant="outline-primary"
          onClick={() => setLines([...lines, { name: "", description: "", currency: "ZAR", price: "" }])}
        >
          <Plus />
        </Button>
      </div>
      <Form.Text className="ms-3">{FormText}</Form.Text>

      <table className="table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Currency</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {lines &&
            lines.map((line, index) => (
              <tr key={index}>
                <td>
                  <Form.Control
                    type="text"
                    value={line.name}
                    onChange={(e) => updateLine(index, { name: e.target.value })}
                  />
                </td>
                <td>
                  <Form.Select value={line.currency} onChange={(e) => updateLine(index, { currency: e.target.value })}>
                    <option value="ZAR">ZAR</option>
                    <option value="USD">USD</option>
                  </Form.Select>
                </td>
                <td>
                  <Form.Control
                    type="number"
                    value={line.price}
                    onChange={(e) => updateLine(index, { price: e.target.value })}
                  />
                </td>
                <td>
                  <Button variant="outline-danger" onClick={() => setLines(lines.filter((_, i) => i !== index))}>
                    <Trash />
                  </Button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};

export default TicketLines;
