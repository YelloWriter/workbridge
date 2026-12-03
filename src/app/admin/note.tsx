export function AdminNote({ title, body }: { title: string; body: string }) {
  return (
    <div className="wb-admin-note">
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  );
}

export function AdminDenied() {
  return <AdminNote title="관리자 계정이 아닙니다." body="이 화면은 관리자만 볼 수 있습니다." />;
}

export function AdminOffline() {
  return <AdminNote title="서버에 연결되지 않았습니다" body="잠시 뒤 다시 열어 주세요." />;
}
