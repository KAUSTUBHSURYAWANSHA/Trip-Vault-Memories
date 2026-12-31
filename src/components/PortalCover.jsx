// A static cover container. Navigation uses the standard Next.js transition.
export default function PortalCover({ children }) {
  return <div className="cover-frame relative h-[350px] md:h-[550px] rounded-3xl overflow-hidden">{children}</div>;
}
