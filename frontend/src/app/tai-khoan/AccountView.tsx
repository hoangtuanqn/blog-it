'use client';

import { Gate } from '@/components/ui/Gate';
import { MyComments } from './MyComments';
import { NotifySettings } from './NotifySettings';
import { ProfileForm } from './ProfileForm';
import { ReadHistory } from './ReadHistory';

export function AccountView() {
  return (
    <Gate>
      {(me) => (
        <>
          <ProfileForm me={me} />
          <NotifySettings />
          <MyComments />
          <ReadHistory />
        </>
      )}
    </Gate>
  );
}
