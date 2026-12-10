import { ChangeEvent, FormEvent, useState, useEffect } from 'react';
import { useClasses } from '../context/ClassContext';
import { startOfDay, endOfDay, startOfHour, addHours } from 'date-fns';
import { Modal, Button, Form, InputGroup } from "react-bootstrap";
import LocationSelect from '../../kloko/LocationSelect';
import { KlokoUserLocation } from '../../kloko/kloko.types';
import { toDateInputValue, toDateTimeInputValue } from './functions';
import { AddClassModalProps, ClassFormData, ClassRepeatType } from '../classes.types';

const AddClassModal = ({ isOpen, onClose, classToEdit, currentDate }: AddClassModalProps) => {
  const { addClass, updateClass } = useClasses();

  const [formData, setFormData] = useState<ClassFormData>({
    title: '',
    start_time: '',
    end_time: '',
    location: '',
    lat: '', lng: '',
    max_participants: 20,
    currentEnrollment: 0,
    isMultiDay: false,
    description: '',
    keywords: '',
    currency: 'ZAR',
    price: 1000,
    overlay_text: "N",
    enable_bookings: "Y",
    show_as_news: "N",
    repeatPattern: {
      enabled: false,
      type: 'weekly',
      until: ''
    }
  });

  const setLocation = (location: KlokoUserLocation | undefined) => {
    if (!location) return;
    const data = { ...formData, lat: location.lat, lng: location.lng, location: location.name };
    setFormData(data);
  }

  useEffect(() => {
    if (isOpen && classToEdit) {
      // The class list API doesn't return description, overlay_text etc., so they stay unset here (rather than
      // defaulted) and an update doesn't overwrite the stored values.
      setFormData({
        ...(classToEdit as unknown as ClassFormData),
        start_time: new Date(classToEdit.start_time).toISOString().slice(0, 16),
        end_time: new Date(classToEdit.end_time).toISOString().slice(0, 16),
        repeatPattern: { ...formData.repeatPattern, enabled: false },
      });
    } else if (isOpen) {
      const baseDate = currentDate ? new Date(currentDate) : new Date();
      const nextHour = startOfHour(addHours(baseDate, 1));
      const startTimeString = nextHour.toISOString().slice(0, 16);
      const endTimeString = addHours(nextHour, 1).toISOString().slice(0, 16);

      setFormData((prev) => ({
        ...prev,
        start_time: startTimeString,
        end_time: endTimeString,
      }));
    }
  }, [isOpen, classToEdit]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const startDate = new Date(formData.start_time);
    const endDate = new Date(formData.end_time);
    const durationInMinutes = (endDate.getTime() - startDate.getTime()) / 60000;
    
    const classData = {
      ...formData,
      start_time: startDate,
      end_time: endDate,
      duration: durationInMinutes,
    };

    if (classToEdit) {
      updateClass(classToEdit.id, classData);
    } else {
      addClass(classData);
    }

    onClose();
  };

  const handleMultiDayToggle = (checked: boolean) => {
    const baseDate = currentDate ? new Date(currentDate) : new Date();
    let newStartTime = "";
    let newEndTime = "";

    if (checked) {
      // Multi-day events use date-only inputs.
      newStartTime = toDateInputValue(startOfDay(baseDate));
      newEndTime = toDateInputValue(endOfDay(baseDate));
    } else {
      // Regular classes start at the next hour and last an hour.
      const nextHour = startOfHour(addHours(baseDate, 1));
      newStartTime = toDateTimeInputValue(nextHour);
      newEndTime = toDateTimeInputValue(addHours(nextHour, 1));
    }

    setFormData((prev) => ({
      ...prev,
      isMultiDay: checked,
      start_time: newStartTime,
      end_time: newEndTime,
      repeatPattern: {
        ...prev.repeatPattern,
        enabled: checked ? false : prev.repeatPattern.enabled,
      },
    }));
  };

  if (!isOpen) return null;

  const handleStartTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newStartTime = new Date(e.target.value);
    const currentEndTime = new Date(formData.end_time);
    const duration = (currentEndTime.getTime() - new Date(formData.start_time).getTime()) / 60000; // duration in minutes

    const newEndTime = new Date(newStartTime.getTime() + duration * 60000);
    setFormData((prev) => ({
      ...prev,
      start_time: e.target.value,
      end_time: toDateTimeInputValue(newEndTime),
    }));
  };

  const handleEndTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newEndTime = new Date(e.target.value);
    const startTime = new Date(formData.start_time);

    if (newEndTime <= startTime) {
      const adjustedEndTime = new Date(startTime.getTime() + 60 * 60000); // 60 minutes after start time
      setFormData((prev) => ({
        ...prev,
        end_time: toDateTimeInputValue(adjustedEndTime),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        end_time: e.target.value,
      }));
    }
  };

  return (
    <Modal show={isOpen} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{classToEdit ? "Edit Class" : "Add New Class"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Class Title</Form.Label>
            <Form.Control
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Start Time</Form.Label>
            <Form.Control
              type={formData.isMultiDay ? "date" : "datetime-local"}
              required
              value={formData.start_time}
              onChange={handleStartTimeChange}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>End Time</Form.Label>
            <Form.Control
              type={formData.isMultiDay ? "date" : "datetime-local"}
              required
              value={formData.end_time}
              min={formData.start_time} // Prevent selecting dates earlier than start time
              onChange={handleEndTimeChange}
            />
          </Form.Group>
          <LocationSelect value={formData.location} onChange={setLocation} />
          <Form.Group className="mb-3">
            <Form.Label>Price</Form.Label>
            <InputGroup className="mb-3">
              <Form.Select
                value={formData.currency}
                onChange={(e) => setFormData((prev) => ({ ...prev, currency: e.target.value }))}
              >
                <option value="ZAR">ZAR</option>
                <option value="USD">USD</option>
              </Form.Select>
              <Form.Control
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => setFormData((prev) => ({ ...prev, price: parseFloat(e.target.value) }))}
              />
            </InputGroup>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Keywords</Form.Label>
            <Form.Control
              type="text"
              value={formData.keywords}
              onChange={(e) => setFormData((prev) => ({ ...prev, keywords: e.target.value }))}
            />
            <Form.Text className="text-muted">
              Separate keywords with commas. E.g. Salsa, Couples, Advanced
            </Form.Text>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Max Capacity</Form.Label>
            <Form.Control
              type="number"
              required
              min="1"
              value={formData.max_participants}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, max_participants: parseInt(e.target.value) }))
              }
            />
          </Form.Group>
          {!classToEdit && !formData.isMultiDay && (
            <Form.Check
              type="checkbox"
              id="repeatClass"
              label="Repeat Class"
              checked={formData.repeatPattern.enabled}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  repeatPattern: {
                    ...prev.repeatPattern,
                    enabled: e.target.checked,
                  },
                }))
              }
              className="mb-3"
            />
          )}
          {formData.repeatPattern.enabled && !formData.isMultiDay && (
            <div className="ps-3">
              <Form.Group className="mb-3">
                <Form.Label>Repeat Type</Form.Label>
                <Form.Select
                  value={formData.repeatPattern.type}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      repeatPattern: {
                        ...prev.repeatPattern,
                        type: e.target.value as ClassRepeatType,
                      },
                    }))
                  }
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Repeat Until</Form.Label>
                <Form.Control
                  type="date"
                  required={formData.repeatPattern.enabled}
                  value={formData.repeatPattern.until}
                  min={formData.start_time} // Prevent selecting dates earlier than start time
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      repeatPattern: {
                        ...prev.repeatPattern,
                        until: e.target.value,
                      },
                    }))
                  }
                />
              </Form.Group>
            </div>
          )}
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {classToEdit ? "Update Class" : "Add Class"}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default AddClassModal;