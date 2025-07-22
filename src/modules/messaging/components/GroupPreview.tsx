import React from 'react';
import AddMemberIcon from '@/assets/images/add_member.svg?react';
import RenameIcon from '@/assets/images/rename.svg?react';

interface GroupPreviewProps {
  selectedUsers: any[];
}

const GroupPreview: React.FC<GroupPreviewProps> = ({ selectedUsers }) => {
  return (
    <div className="flex flex-col items-center py-8 px-4">
      <div className="flex gap-x-2 mb-2">
        {selectedUsers.slice(0, 3).map((u: any) => (
          <img key={u.id} src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full border-2 border-white" />
        ))}
        {selectedUsers.length > 3 && (
          <span className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold border-2 border-white">+{selectedUsers.length - 3}</span>
        )}
      </div>
      <div className="font-semibold text-base mb-1">{selectedUsers.map((u: any) => u.name).join(', ')}</div>
      <div className="text-xs text-gray-500 mb-2">You created this group</div>
      <div className="flex gap-4">
        <button className="flex flex-col items-center text-gray-500 hover:text-gray-700">
          <AddMemberIcon className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mb-1"/>
          <span className="text-xs">Add</span>
        </button>
        <button className="flex flex-col items-center text-gray-500 hover:text-gray-700">
          <RenameIcon className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mb-1"/>
          <span className="text-xs">Rename</span>
        </button>
      </div>
    </div>
  );
};

export default GroupPreview; 