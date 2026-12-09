import { User } from "../../auth/types/user.types";

export type PropertyValue = string | number | boolean | null;

export type Property = {
  id?: number;
  user_id?: number;
  name: string;
  value: PropertyValue; // primitive, or a JSON-stringified object serialized as a string
  type?: string;
  options?: string[];
};

/** Editable profile fields held in `ProfileForm` state: the user, with `avatar` temporarily a `File` while uploading. */
export type Profile = Omit<User, "avatar"> & {
  avatar?: string | File;
  homecity?: string;
  homelat?: number | string;
  homelng?: number | string;
};

export type UserPropertyFormProps = {
  onSave: () => void;
  /** Append "(Optional)" to each label. Defaults to true. */
  optionalLabel?: boolean;
};
