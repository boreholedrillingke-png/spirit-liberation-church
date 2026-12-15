import Link from "next/link";
export default function NotFound() {
  return (<div className="empty-wrap"><div className="card empty stack"><h1 className="title">Page not found</h1><p>That page does not exist.</p><Link className="btn gold" href="/">Go home</Link></div></div>);
}
