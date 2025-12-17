import React from 'react';
import PropTypes from 'prop-types';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';

const SpotDetailsModal = ({ isOpen, toggle, spotDetails }) => {
  if (!spotDetails) return null;

  const { range, duration, suspiciousNotes } = spotDetails;

  return (
    <Modal isOpen={isOpen} toggle={toggle}>
      <ModalHeader toggle={toggle}>Spot Details</ModalHeader>
      <ModalBody>
        <p><strong>Range:</strong> {range}</p>
        <p><strong>Duration:</strong> {duration} minutes</p>
        <p><strong>Suspicious Notes:</strong> {suspiciousNotes}</p>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={toggle}>Close</Button>
      </ModalFooter>
    </Modal>
  );
};

SpotDetailsModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  toggle: PropTypes.func.isRequired,
  spotDetails: PropTypes.shape({
    range: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    suspiciousNotes: PropTypes.string.isRequired,
  }),
};

export default SpotDetailsModal;