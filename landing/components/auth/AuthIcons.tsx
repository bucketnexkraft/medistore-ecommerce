import {
  FiArrowRight,
  FiArrowUpRight,
  FiEye,
  FiEyeOff,
  FiMail,
  FiPhone,
  FiX,
} from "react-icons/fi";
import type { IconBaseProps } from "react-icons";

export function MailIcon(props: IconBaseProps) {
  return <FiMail aria-hidden="true" {...props} />;
}

export function PhoneIcon(props: IconBaseProps) {
  return <FiPhone aria-hidden="true" {...props} />;
}

export function EyeOpenIcon(props: IconBaseProps) {
  return <FiEye aria-hidden="true" {...props} />;
}

export function EyeClosedIcon(props: IconBaseProps) {
  return <FiEyeOff aria-hidden="true" {...props} />;
}

export function ArrowRightIcon(props: IconBaseProps) {
  return <FiArrowRight aria-hidden="true" {...props} />;
}

export function ArrowUpRightIcon(props: IconBaseProps) {
  return <FiArrowUpRight aria-hidden="true" {...props} />;
}

export function CloseIcon(props: IconBaseProps) {
  return <FiX aria-hidden="true" {...props} />;
}
