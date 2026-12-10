import { ChangeEvent, FormEvent, useContext, useState, useEffect } from "react";
import { Form, Button, InputGroup, Spinner } from "react-bootstrap";
import { LoyaltyContext } from "./context/loyaltyprovider";
import useFileLoader from "../../packages/content/usefileloader";
import useUser from "../auth/context/useuser";
import { useToast } from "../toasts/usetoast";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import { useTranslation } from 'react-i18next';
import { LoyaltySystemFormData } from "./loyalty.types";

const LoyaltySystemForm = () => {
  const { t } = useTranslation();
  const loyalty = useContext(LoyaltyContext);
  if (!loyalty) {
    throw new Error("LoyaltySystemForm was used outside of a LoyaltyProvider");
  }
  const { createSystem, updateSystem, system } = loyalty;
  const { addToast } = useToast();

  const [formData, setFormData] = useState<LoyaltySystemFormData>({
    stamps_required: "10",
    name: "",
    description: "",
    reward_description: "",
    image: "",
  });

  const canSave =
    !!formData.name && !!formData.reward_description;

  const [imageUrl, setImageUrl] = useState(""); // Store the image URL
  const [hasChanges, setHasChanges] = useState(false); // Track if there are changes


  const handleFileUploadSuccess = (response: { filename: string }) => {
    const fileName = response.filename;
    setImageUrl(combineUrlAndPath(process.env.REACT_APP_FILES, fileName));
    return fileName;
  };

  const handleFileUploadError = (error: string) => {
    console.error("File upload failed");
    addToast("File upload error", error, "danger" );
  };

  const {
    fileData,
    fileInputRef,
    status,
    loading,
    fileSelected,
    uploadFile,
    isFileSelected,
  } = useFileLoader("LOYALTY", handleFileUploadSuccess, handleFileUploadError);

  useEffect(() => {
    if (system) {
      setFormData({
        stamps_required: `${system.stamps_required ?? ""}`,
        name: system.name || "",
        description: system.description || "",
        reward_description: system.reward_description || "",
        image: system.image || "",
      });
      setImageUrl(system.image || "");
    }
  }, [system]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setHasChanges(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const updatedFormData = { ...formData };

    if (isFileSelected && fileInputRef.current?.files) {
      const fileName = (await uploadFile(fileInputRef.current.files)) as string;
      updatedFormData.image = fileName;
    } else {
      updatedFormData.image = imageUrl;
    }

    if (system) {
      await updateSystem(
        system.id,
        updatedFormData.name,
        updatedFormData.description,
        updatedFormData.image,
        Number(updatedFormData.stamps_required),
        updatedFormData.reward_description
      );
    } else {
      await createSystem(
        updatedFormData.name,
        updatedFormData.description,
        updatedFormData.image,
        Number(updatedFormData.stamps_required),
        updatedFormData.reward_description
      );
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group controlId="formStartDate">
        <Form.Label>{t('loyalty.nameProgram')}</Form.Label>
        <Form.Control
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
        <Form.Text>{t('loyalty.nameProgramHint')}</Form.Text>
      </Form.Group>

      <Form.Group controlId="formImage">
        <Form.Label>{t('loyalty.stampCardLogo')}</Form.Label>
        <InputGroup>
          {loading ? (
            <Spinner animation="border" />
          ) : (
            <>
              <Form.Control
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  fileSelected(e);
                  setHasChanges(true); // Mark as changed
                }}
              />
            </>
          )}
        </InputGroup>
        <Form.Text>{t('loyalty.stampCardLogoHint')}</Form.Text>
        {fileData || imageUrl ? (
          <img
            src={fileData || combineUrlAndPath(process.env.REACT_APP_FILES, imageUrl)}
            alt="Preview"
            className="img-preview"
          />
        ) : null}
      </Form.Group>

      <Form.Group>
        <Form.Label>{t('loyalty.stampsRequired')}</Form.Label>
        <Form.Control
          type="number"
          readOnly
          disabled
          name="stamps_required"
          value={formData.stamps_required}
          onChange={handleChange}
          placeholder={t('loyalty.stampsRequiredPlaceholder')}
        />
      </Form.Group>

      <Form.Group controlId="formEndDate">
        <Form.Label>{t('loyalty.reward')}</Form.Label>
        <Form.Control
          type="text"
          name="reward_description"
          value={formData.reward_description}
          onChange={handleChange}
        />
        <Form.Text>{t('loyalty.rewardHint')}</Form.Text>
      </Form.Group>

      <div className="py-3">
        <Button
          variant="primary"
          type="submit"
          disabled={!hasChanges || loading || !canSave}
        >
          {system ? t('loyalty.update') : t('loyalty.create')}
        </Button>
      </div>
      {status && <div>{status}</div>}
    </Form>
  );
};

export default LoyaltySystemForm;
