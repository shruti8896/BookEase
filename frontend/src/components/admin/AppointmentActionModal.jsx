import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import { formatDateIST, formatTimeIST } from '../../utils/format.js'

// "Are you sure?" dialog before completing or cancelling an appointment.
// action: { appointment, newStatus } or null (closed). Both changes are final.
function AppointmentActionModal({ action, isSaving, onConfirm, onClose }) {
  const isCancel = action?.newStatus === 'cancelled'
  const appointment = action?.appointment

  return (
    <Modal
      isOpen={Boolean(action)}
      onClose={isSaving ? () => {} : onClose}
      title={isCancel ? 'Cancel this appointment?' : 'Mark as completed?'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Go back
          </Button>
          <Button variant={isCancel ? 'danger' : 'primary'} onClick={onConfirm} loading={isSaving}>
            {isCancel ? 'Cancel appointment' : 'Mark completed'}
          </Button>
        </>
      }
    >
      {appointment && (
        <p>
          {appointment.customer?.name ?? 'Deleted customer'} · {appointment.serviceName} ·{' '}
          {formatDateIST(appointment.startAt)} at {formatTimeIST(appointment.startAt)}.{' '}
          {isCancel ? 'The time slot becomes free to book again.' : ''} This cannot be undone.
        </p>
      )}
    </Modal>
  )
}

export default AppointmentActionModal
