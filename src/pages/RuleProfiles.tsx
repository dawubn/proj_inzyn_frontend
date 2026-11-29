import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Archive, ListChecks, Pencil, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import {
  archiveValidationProfile,
  PRIVATE_PROFILES_QUERY,
  type ValidationProfileSummary,
} from '@/api/validationProfiles';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import {
  profileOutlineButtonClass,
  profilePageClass,
  profilePanelClass,
  profilePanelHeaderClass,
  profilePrimaryButtonClass,
  profileTitleClass,
} from '@/features/profiles/profileStyles';
import { useValidationProfiles } from '@/hooks/analysis/useValidationProfiles';
import { editProfileUrl, NEW_PROFILE_ROUTE } from '@/lib/profileRoutes';

export default function RuleProfiles() {
  const profiles = useValidationProfiles();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [archiveTarget, setArchiveTarget] = useState<ValidationProfileSummary | null>(null);
  const [notice, setNotice] = useState(
    (location.state as { notice?: string } | null)?.notice ?? '',
  );
  const archive = useMutation({
    mutationFn: archiveValidationProfile,
    onSuccess: async () => {
      setArchiveTarget(null);
      setNotice('Custom profile archived.');
      await queryClient.invalidateQueries({ queryKey: PRIVATE_PROFILES_QUERY });
    },
  });

  return (
    <div className={`${profilePageClass} space-y-5`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={profileTitleClass}>Custom profiles</h1>
          <p className="mt-1.5 text-sm text-gray-600">
            Create reusable sets of validation rules for your documents.
          </p>
        </div>
        <Button asChild className={profilePrimaryButtonClass}>
          <Link to={NEW_PROFILE_ROUTE}>
            <Plus /> New custom profile
          </Link>
        </Button>
      </div>
      {notice && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </p>
      )}
      {profiles.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {profiles.error.message}
        </p>
      )}
      <Card className={profilePanelClass}>
        <CardHeader className={profilePanelHeaderClass}>
          <CardTitle role="heading" aria-level={2}>
            Saved profiles
          </CardTitle>
        </CardHeader>
        {profiles.isPending && (
          <p role="status" className="p-5 text-sm text-gray-600">
            Loading profiles…
          </p>
        )}
        {profiles.data?.length === 0 && (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <div className="mb-3 grid size-11 place-items-center rounded-lg border border-gray-200 bg-gray-50">
              <ListChecks className="size-5 text-gray-600" aria-hidden />
            </div>
            <p className="font-semibold">No custom profiles yet</p>
            <p className="mt-1 max-w-xs text-sm text-gray-600">
              Create a profile to reuse the same checks across documents.
            </p>
          </div>
        )}
        {!!profiles.data?.length && (
          <ul className="divide-y divide-[#E5E5E5]">
            {profiles.data.map((item) => (
              <li
                key={item.id}
                className="flex min-w-0 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-gray-200 bg-gray-50">
                    <ListChecks className="size-5 text-gray-600" aria-hidden />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-semibold [overflow-wrap:anywhere]">{item.name}</h3>
                    {item.description && (
                      <p className="whitespace-pre-wrap text-sm text-gray-600 [overflow-wrap:anywhere]">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" className={profileOutlineButtonClass}>
                    <Link to={editProfileUrl(item.id)}>
                      <Pencil /> Edit
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    onClick={() => {
                      archive.reset();
                      setArchiveTarget(item);
                    }}
                  >
                    <Archive /> Archive
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <AlertDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(next) => {
          if (!next && !archive.isPending) setArchiveTarget(null);
        }}
      >
        <AlertDialogContent>
          <div>
            <AlertDialogTitle>Archive {archiveTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This profile will be removed from the choices for new analyses. Existing reports keep
              their checks.
            </AlertDialogDescription>
          </div>
          {archive.error && (
            <p role="alert" className="text-sm text-red-700">
              {archive.error.message}
            </p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <AlertDialogCancel asChild>
              <Button
                variant="outline"
                className={profileOutlineButtonClass}
                disabled={archive.isPending}
              >
                Cancel
              </Button>
            </AlertDialogCancel>
            <Button
              className={profilePrimaryButtonClass}
              disabled={archive.isPending}
              onClick={() => {
                if (archiveTarget) archive.mutate(archiveTarget.id);
              }}
            >
              {archive.isPending ? 'Archiving…' : 'Archive profile'}
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
