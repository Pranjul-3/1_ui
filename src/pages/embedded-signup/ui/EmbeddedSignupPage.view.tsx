import { CirclePlus, Info, Loader2, RefreshCw } from "lucide-react";
import { BUTTON_TEXT, EMBEDDED_SIGNUP_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button, Dropdown, Table, TitleBar } from "@/shared/ui/reusablecomponent";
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
            <Button variant="outline" icon={<RefreshCw size={16} className={cx(p.isRefreshing && styles.spin)} />} onClick={p.refresh} disabled={p.isRefreshing} disabledReason={BUTTON_TEXT.loading}>
              {T.refresh}
            </Button>
            <Button icon={<CirclePlus size={18} />} onClick={signup.start} loading={signup.isBusy} disabled={!signup.canStart} disabledReason={signup.disabledReason}>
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

      <div className={styles.wabaPicker}>
        <Dropdown
          label={T.wabaLabel}
          placeholder={T.wabaPlaceholder}
          options={p.wabaOptions}
          value={p.selectedWabaId}
          onChange={p.selectWaba}
          clearable={false}
          searchable
          disabled={p.wabaOptions.length === 0}
          disabledReason={T.noWabas}
          helperText={p.hasNoWabas ? T.noWabas : undefined}
        />
      </div>

      <Table
        data={p.phoneNumbers}
        columns={PHONE_NUMBER_COLUMNS}
        getRowId={(row) => row.phone_number_id}
        isLoading={p.isLoadingNumbers}
        showSearchInput
        emptyMessage={T.emptyNumbers}
        downloadFileName={T.downloadFileName}
      />
    </div>
  );
}
