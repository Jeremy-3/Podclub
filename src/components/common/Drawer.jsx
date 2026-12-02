import Modal from "./Modal";

export default function Drawer({ side = "right", ...props }) {
  return <Modal placement={side} {...props} />;
}
