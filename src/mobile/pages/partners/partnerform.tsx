import { ChangeEvent, useState, useEffect } from "react";
import {
  Button,
  Form,
  InputGroup,
  Row,
  Col,
  Spinner,
} from "react-bootstrap";
import { usePartnerRoles } from "./usepartnerroles";
import useUser from "../../../packages/auth/context/useuser";
import UserPropertyForm from "../../../packages/profile/userpropertyform";
import useFileLoader from "../../../packages/content/usefileloader";
import useToast from "../../../packages/toasts/usetoast";

import CapturePhoto from "../../../packages/photo/capturephoto";
import { UploadResponse } from "../../../packages/content/content.types";
import { Camera } from "react-bootstrap-icons";
import { useTranslation } from "react-i18next";
import { combineUrlAndPath } from "../../../functions/combineurlandpath";
import { PartnerBankingDetails, PartnerProfileDraft, OfferingGroup, PartnerRoleOption, UserRole } from "./partners.types";
import { Tabs, Tab } from "react-bootstrap";

import OfferingTab from "./offeringtab";


const emptyBankingDetails: PartnerBankingDetails = {
  id: "",
  partner_id: "",
  bank_name: "",
  account_number: "",
  branch_code: "",
  payment_method: "",
  paypal_username: "",
};

type FormControlElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

type PartnerFormProps = {
  show?: boolean;
  handleClose?: () => void;
  offerings?: OfferingGroup[];
  offeringsLoading?: boolean;
  offeringsError?: Error | null;
  /** Passed by the profile page; not read by the form. */
  id?: number | string;
  roles?: UserRole[];
};

const PartnerForm = (_props: PartnerFormProps) => {

  const { t } = useTranslation();
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [bankDetails, setBankDetails] = useState<PartnerBankingDetails>(emptyBankingDetails);
  const { addToast } = useToast();

  const [profile, setProfile] = useState<PartnerProfileDraft>({});
  const { roles, roleList, updatePartnerRoles, bankingDetails } =
    usePartnerRoles();
  const { user, saveUser } = useUser();


  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [showCapturePhoto, setShowCapturePhoto] = useState(false);
  const handleFileUploadSuccess = (response: UploadResponse) => {
    const fileName = response.filename;
    const avatarUrl = combineUrlAndPath(process.env.REACT_APP_FILES, fileName);
    setProfile({ ...profile, avatar: avatarUrl });
    // Immediately save the updated avatar to the user profile
    saveUser({
      ...user,
      avatar: avatarUrl,
    });
    return fileName;
  };
  const handleFileUploadError = () => {
    console.error("File upload failed");
  };


  
  const handleAvatarChange = (e: ChangeEvent<FormControlElement>) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      fileSelected(e);
      setAvatarPreview(URL.createObjectURL(file));
      setProfile({ ...profile, avatar: file });
    }
  };
  const handleCapturePhoto = (dataUrl: string) => {
    setAvatarPreview(dataUrl);
    setProfile({ ...profile, avatar: dataUrl });
    // Immediately save the captured photo as avatar
    saveUser({
      ...user,
      avatar: dataUrl,
    });
    setShowCapturePhoto(false);
  };

  const {
    fileInputRef,
    loading: fileLoading,
    fileSelected,
    uploadFile,
    isFileSelected,
  } = useFileLoader<string>(
    "USER_AVATAR",
    handleFileUploadSuccess,
    handleFileUploadError
  );

  useEffect(() => {
    setProfile({
      firstname: user?.firstname || "",
      lastname: user?.lastname || "",
      avatar: user?.picture || user?.avatar || null,
    });
  }, [user]);

  useEffect(() => {
    setSelectedRoles(roles || []);
  }, [roles]);

  useEffect(() => {
    // Ensure bankingDetails is not null or undefined
    setBankDetails(bankingDetails || emptyBankingDetails);
  }, [bankingDetails]);

  const handleRoleChange = (role: PartnerRoleOption) => {
    if (hasRole(role)) {
      setSelectedRoles(selectedRoles.filter((r) => r.role_id !== role.id));
    } else {
      setSelectedRoles([
        ...selectedRoles,
        { role_id: role.id, name: role.name },
      ]);
    }
  };

  const handlePaymentMethodChange = (method: string) => {
    setBankDetails((prevDetails) => ({
      ...prevDetails,
      payment_method: method,
      paypal_username: "",
      bank_name: "",
      account_number: "",
      branch_code: "",
    }));
  };

  const handleChange = (e: ChangeEvent<FormControlElement>) => {
    const { name, value } = e.target;
    setProfile((prevProfile) => ({
      ...prevProfile,
      [name]: value,
    }));
  };

  const hasRole = (role: PartnerRoleOption) => {
    return !!selectedRoles.find((r) => r.role_id === role.id);
  };

  const base64ToFile = (dataUrl: string, filename: string) => {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)?.[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const handleSave = async () => {
    // setLoading(true);
    let avatarUrl: string | null = typeof profile.avatar === "string" ? profile.avatar : null;

    if (
      profile.avatar &&
      typeof profile.avatar === "string" &&
      profile.avatar.startsWith("data:image")
    ) {
      const avatarFile = base64ToFile(profile.avatar, "avatar.jpg");
      const fileArray = [avatarFile];
      const file = await uploadFile(fileArray);
      avatarUrl = combineUrlAndPath(process.env.REACT_APP_FILES, file);
    } else if (isFileSelected && fileInputRef.current?.files) {
      const file = await uploadFile(fileInputRef.current.files);
      avatarUrl = combineUrlAndPath(process.env.REACT_APP_FILES, file);
    }

    const updatedProfile = { ...profile, avatar: avatarUrl };
    saveUser(updatedProfile);
    addToast("Profile Updated", "Your profile has been updated", "success");

    updatePartnerRoles(selectedRoles, bankDetails);

    // setLoading(false);
  };

  return (
    <Form>
      <h1>Partner Profile</h1>
      <Tabs defaultActiveKey="profile" id="partner-form-tabs" className="mb-3">
        <Tab eventKey="profile" title={t("Profile")}>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="firstname">
                <Form.Label>{t("partnerSignup.firstNameLabel")}</Form.Label>
                <Form.Control
                  type="text"
                  name="firstname"
                  value={profile.firstname || ""}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="lastname">
                <Form.Label>{t("partnerSignup.lastNameLabel")}</Form.Label>
                <Form.Control
                  type="text"
                  name="lastname"
                  value={profile.lastname || ""}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group>
            <Form.Label>{t("partnerSignup.selectRolesLabel")}</Form.Label>
            <Row>
              {roleList.map((role) => (
                <Col key={role.id} xs={6}>
                  <Form.Check
                    type="checkbox"
                    label={t(role.name)}
                    value={role.id}
                    checked={hasRole(role)}
                    onChange={() => handleRoleChange(role)}
                  />
                </Col>
              ))}
            </Row>
          </Form.Group>

          <Form.Group controlId="avatar">
            <Form.Label>{t("partnerSignup.avatarLabel")}</Form.Label>
            <InputGroup>
              {fileLoading ? (
                <Spinner animation="border" />
              ) : (
                <Form.Control
                  type="file"
                  name="avatar"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  ref={fileInputRef}
                />
              )}

              <Button
                variant="primary"
                onClick={() => setShowCapturePhoto(true)}
              >
                <Camera />
              </Button>
            </InputGroup>
            <div
              style={{
                border: "1px solid #ccc",
                padding: "5px",
                marginTop: "5px",
                height: "100px",
                width: "100px",
              }}
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar Preview"
                  className="img-preview mt-2"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                  }}
                />
              ) : typeof profile.avatar === "string" && profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt="Avatar Preview"
                  className="img-preview mt-2"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                  }}
                />
              ) : null}
            </div>
          </Form.Group>

          <Form.Group className="mt-3">
            <Form.Label>{t("partnerSignup.preferredPaymentLabel")}</Form.Label>
            <Form.Check
              type="radio"
              label={t("partnerSignup.paypalLabel")}
              value="paypal"
              checked={bankDetails.payment_method === "paypal"}
              onChange={() => handlePaymentMethodChange("paypal")}
            />
            <Form.Check
              type="radio"
              label={t("partnerSignup.bankDepositLabel")}
              value="bank"
              checked={bankDetails.payment_method === "bank"}
              onChange={() => handlePaymentMethodChange("bank")}
            />
          </Form.Group>

          {bankDetails.payment_method === "paypal" && (
            <Form.Group className="mt-3">
              <Form.Label>{t("partnerSignup.paypalUsernameLabel")}</Form.Label>
              <Form.Control
                type="text"
                placeholder={t("partnerSignup.paypalUsernameLabel")}
                value={bankDetails.paypal_username}
                onChange={(e) =>
                  setBankDetails({
                    ...bankDetails,
                    paypal_username: e.target.value,
                  })
                }
              />
            </Form.Group>
          )}

          {bankDetails.payment_method === "bank" && (
            <>
              <Form.Group className="mt-3">
                <Form.Label>{t("partnerSignup.bankNameLabel")}</Form.Label>
                <Form.Control
                  type="text"
                  placeholder={t("partnerSignup.bankNameLabel")}
                  value={bankDetails.bank_name}
                  onChange={(e) =>
                    setBankDetails({
                      ...bankDetails,
                      bank_name: e.target.value,
                    })
                  }
                />
              </Form.Group>
              <Form.Group className="mt-3">
                <Form.Label>{t("partnerSignup.accountNumberLabel")}</Form.Label>
                <Form.Control
                  type="text"
                  placeholder={t("partnerSignup.accountNumberLabel")}
                  value={bankDetails.account_number}
                  onChange={(e) =>
                    setBankDetails({
                      ...bankDetails,
                      account_number: e.target.value,
                    })
                  }
                />
              </Form.Group>
              <Form.Group className="mt-3">
                <Form.Label>{t("partnerSignup.branchCodeLabel")}</Form.Label>
                <Form.Control
                  type="text"
                  placeholder={t("partnerSignup.branchCodeLabel")}
                  value={bankDetails.branch_code}
                  onChange={(e) =>
                    setBankDetails({
                      ...bankDetails,
                      branch_code: e.target.value,
                    })
                  }
                />
              </Form.Group>
            </>
          )}
          <UserPropertyForm onSave={handleSave} />
        </Tab>
        {selectedRoles.map((roleObj) => {
          const role = roleList.find((r) => r.id === roleObj.role_id);
          if (!role) return null;
          return (
            <Tab key={role.id} eventKey={role.name} title={t(role.name)}>
              {/* Empty tab for {role.name} */}
              <OfferingTab role={role} />
            </Tab>
          );
        })}
      </Tabs>

      <CapturePhoto
        show={showCapturePhoto}
        onPhoto={handleCapturePhoto}
        onClose={() => setShowCapturePhoto(false)}
        useRearCamera={false}
      />
    </Form>
  );
};

export default PartnerForm;
