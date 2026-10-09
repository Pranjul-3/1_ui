import { CirclePlus, Info, Loader2, RefreshCw } from "lucide-react";
import { BUTTON_TEXT, EMBEDDED_SIGNUP_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import {
  Button,
  Dropdown,
  Table,
  TitleBar,
  TEXT_MAX_CHARS,
} from "@/shared/ui/reusablecomponent";
import { useEmbeddedSignupPage } from "./EmbeddedSignupPage.hook";
import { PHONE_NUMBER_COLUMNS } from "./phoneNumberColumns";
import styles from "./EmbeddedSignupPage.module.scss";

const T = EMBEDDED_SIGNUP_TEXT;

export function EmbeddedSignupPage() {
  const p = useEmbeddedSignupPage();
  const { signup } = p;

  return (
    <div className={styles.root}>
      <TitleBar
        title={T.pageTitle}
        subtitle={T.pageSubtitle}
        actions={
          <>
            <Button
              variant="outline"
              icon={
                <RefreshCw
                  size={16}
                  className={cx(p.isSyncing && styles.spin)}
                />
              }
              onClick={() => void p.sync()}
              disabled={!p.selectedWabaId || p.isSyncing}
              disabledReason={
                p.isSyncing ? BUTTON_TEXT.loading : T.syncNeedsWaba
              }
            >
              {T.sync}
            </Button>
            <Button
              icon={<CirclePlus size={18} />}
              onClick={signup.start}
              loading={signup.isBusy}
              disabled={!signup.canStart}
              disabledReason={signup.disabledReason}
            >
              {T.connect}
            </Button>
          </>
        }
      />

      {p.isMockMode && (
        <p className={cx(styles.banner, styles.info)}>
          <Info size={16} aria-hidden />
          {T.mockModeNotice}
        </p>
      )}

      {signup.isBusy && signup.statusMessage && (
        <p className={cx(styles.banner, styles.info)} role="status">
          <Loader2 size={16} className={styles.spin} aria-hidden />
          {signup.statusMessage}
        </p>
      )}

      <Table
        data={p.phoneNumbers}
        columns={PHONE_NUMBER_COLUMNS}
        getRowId={(row) => row.phone_number_id}
        isLoading={p.isLoadingNumbers}
        // No search: the WABA picker sits in the table header (far left) instead.
        emptyMessage={p.hasNoWabas ? T.noWabas : T.emptyNumbers}
        resetPageKey={p.selectedWabaId}
        leftHeaderComponent={
          <Dropdown
            className={styles.waba}
            placeholder={T.wabaLabel}
            options={p.wabaOptions}
            // Long WABA names are cut at 20 characters; the full name shows on hover.
            labelMaxChars={TEXT_MAX_CHARS}
            // "Name (Id)": cut in the middle so the end of the id (where they differ) stays visible.
            labelTruncateMode="middle"
            value={p.selectedWabaId}
            onChange={p.selectWaba}
            clearable={false}
            searchable
            disabled={p.wabaOptions.length === 0}
            disabledReason={T.noWabas}
            name="waba"
          />
        }
        downloadFileName={T.downloadFileName}
      />
    </div>
  );
}
