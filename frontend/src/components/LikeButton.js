import React from 'react';

export default function LikeButton({ liked, onClick, likeCount }) {
  return (
    <button onClick={onClick} style={{color: liked ? 'red' : 'black'}}>
      {liked ? '♥' : '♡'} {likeCount || 0}
    </button>
  );
}
