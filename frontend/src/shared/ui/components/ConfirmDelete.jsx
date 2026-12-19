import Modal from "./Modal.jsx";

const ConfirmDelete = ({ name, onConfirm, onClose }) => (
  <Modal title="काढून टाकायचे?" onClose={onClose}>
    <p className="mb-5"><b>{name}</b> कायमचे काढले जाईल.</p>
    <div className="grid grid-cols-2 gap-3">
      <button type="button" onClick={onClose} className="btn-plain">राहू द्या</button>
      <button type="button" onClick={onConfirm} className="btn-alert">काढून टाका</button>
    </div>
  </Modal>
);

export default ConfirmDelete;
