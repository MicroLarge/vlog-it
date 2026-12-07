function getBaseUrl(req) {
  return (process.env.PUBLIC_API_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
}

function toAbsoluteUrl(urlPath, baseUrl) {
  if (!urlPath) return '';
  if (urlPath.startsWith('http://') || urlPath.startsWith('https://')) return urlPath;
  return `${baseUrl}${urlPath.startsWith('/') ? '' : '/'}${urlPath}`;
}

function formatRelativeTime(date) {
  if (!date) return 'Just now';
  const diffSec = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function formatUser(user, baseUrl) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    telephone: user.telephone,
    subscribers: user.subscribers ?? 0,
    avatarUrl: toAbsoluteUrl(user.avatarUrl, baseUrl),
  };
}

function formatComment(comment, currentUserId, vlogAuthorId) {
  const commentAuthorId =
    typeof comment.author === 'object' && comment.author?._id
      ? comment.author._id.toString()
      : comment.author?.toString();

  const authorName =
    typeof comment.author === 'object' && comment.author?.username
      ? comment.author.username
      : 'Unknown';

  const currentId = currentUserId ? currentUserId.toString() : null;
  const canDelete = Boolean(
    currentId &&
      (commentAuthorId === currentId ||
        (vlogAuthorId && vlogAuthorId === currentId))
  );

  return {
    id: comment._id.toString(),
    author: authorName,
    text: comment.text,
    createdAt: formatRelativeTime(comment.createdAt),
    canDelete,
  };
}

function formatVlog(vlog, currentUserId, baseUrl) {
  const authorId =
    typeof vlog.author === 'object' && vlog.author?._id
      ? vlog.author._id.toString()
      : vlog.author?.toString();

  const authorName =
    typeof vlog.author === 'object' && vlog.author?.username
      ? vlog.author.username
      : 'Unknown';

  const likedByIds = (vlog.likedBy || []).map((id) => id.toString());

  return {
    id: vlog._id.toString(),
    title: vlog.title,
    thumbnail: toAbsoluteUrl(vlog.thumbnail, baseUrl) || null,
    videoUrl: toAbsoluteUrl(vlog.videoUrl, baseUrl) || null,
    views: vlog.views ?? 0,
    likes: likedByIds.length,
    liked: currentUserId ? likedByIds.includes(currentUserId.toString()) : false,
    tags: vlog.tags || [],
    createdAt: formatRelativeTime(vlog.createdAt),
    description: vlog.description || '',
    author: authorName,
    isMine: Boolean(currentUserId && authorId === currentUserId.toString()),
    comments: (vlog.comments || []).map((comment) =>
      formatComment(comment, currentUserId, authorId)
    ),
  };
}

module.exports = { getBaseUrl, formatUser, formatComment, formatVlog };
