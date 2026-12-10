import { Card, Row, Col } from "react-bootstrap";
import ClassCard from "./classcard";
import { MobileDayViewProps } from "../classes.types";

const MobileDayView = ({ selectedDate, getDayClasses, handleClassClick, handleEditClass }: MobileDayViewProps) => {
  const dayClasses = getDayClasses(selectedDate);

  return (
    <Row className="m-4" style={{ minHeight: "50vh" }}>
      {dayClasses.map((cls) => (
        <Col key={cls.id} xs={12} md={6}>
          <Card className="shadow">
            <ClassCard
              cls={cls}
              onClick={() => handleClassClick(cls)}
              onEdit={() => handleEditClass(cls)}
              variant="mobile"
            />
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default MobileDayView;
