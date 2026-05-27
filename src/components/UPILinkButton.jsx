import { buildUPILink, buildTransactionNote } from '../utils/upiLink';
import './UPILinkButton.css';

const APP_CONFIG = {
  gpay: {
    label: 'GPay',
    icon: '💚',
    color: 'var(--gpay-green)',
    appKey: 'gpay',
  },
  phonepe: {
    label: 'PhonePe',
    icon: '💜',
    color: 'var(--phonepe-purple)',
    appKey: 'phonepe',
  },
  paytm: {
    label: 'Paytm',
    icon: '💙',
    color: 'var(--paytm-blue)',
    appKey: 'paytm',
  },
  generic: {
    label: 'UPI',
    icon: '📱',
    color: 'var(--district-muted)',
    appKey: 'generic',
  },
};

export default function UPILinkButton({
  app = 'generic',
  payeeVPA,
  payeeName,
  amount,
  restaurantName,
  date,
  txnRef,
  compact = false,
}) {
  const config = APP_CONFIG[app] || APP_CONFIG.generic;
  const note = buildTransactionNote(restaurantName, date);

  const handleClick = () => {
    const link = buildUPILink(payeeVPA, payeeName, amount, note, txnRef, config.appKey);
    window.open(link, '_self');
  };

  return (
    <button
      className={`upi-btn ${compact ? 'upi-btn--compact' : ''}`}
      style={{ '--upi-color': config.color }}
      onClick={handleClick}
      aria-label={`Pay via ${config.label}`}
    >
      <span className="upi-btn__icon">{config.icon}</span>
      <span className="upi-btn__label">{config.label}</span>
    </button>
  );
}
