import React from 'react';
import { Avatar } from '@mui/material';
import { getInitials, getAvatarColors } from '../utils/avatarColor';

interface TenantAvatarProps {
  name: string;
  size?: number;
}

const TenantAvatar: React.FC<TenantAvatarProps> = ({ name, size = 28 }) => {
  const { bg, fg } = getAvatarColors(name || '?');
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: bg,
        color: fg,
        fontSize: size * 0.4,
        fontWeight: 600,
      }}
    >
      {getInitials(name || '?')}
    </Avatar>
  );
};

export default TenantAvatar;
