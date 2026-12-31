import { Badge } from '../common/Badge';
import { CANDIDATE_STATUS_STYLES } from '../../utils/statusConfig';

export const CandidateStatusBadge = ({ status }) => {
  const style = CANDIDATE_STATUS_STYLES[status] || CANDIDATE_STATUS_STYLES.New;
  return (
    <Badge dotColor={style.dot} className={`${style.bg} ${style.text} ${style.border}`}>
      {status}
    </Badge>
  );
};
