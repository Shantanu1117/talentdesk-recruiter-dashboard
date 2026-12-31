import { Badge } from '../common/Badge';
import { INTERVIEW_STATUS_STYLES } from '../../utils/statusConfig';

export const InterviewStatusBadge = ({ status }) => {
  const style = INTERVIEW_STATUS_STYLES[status] || INTERVIEW_STATUS_STYLES.Scheduled;
  return (
    <Badge dotColor={style.dot} className={`${style.bg} ${style.text} ${style.border}`}>
      {status}
    </Badge>
  );
};
