import Link from "next/link";

export function AppHeader() {
  return (
    <header className="app-header">
      <Link className="brand" href="/">
        <span className="brand-mark" aria-hidden="true" />
        <span>HOLO MECHA LAB</span>
      </Link>
      <nav className="nav" aria-label="主导航">
        <Link href="/projects">项目</Link>
        <Link href="/projects/new">新建</Link>
        <Link href="/login">账号</Link>
        <Link className="primary" href="/projects/demo-rx-workbench/editor">
          进入编辑器
        </Link>
      </nav>
    </header>
  );
}
