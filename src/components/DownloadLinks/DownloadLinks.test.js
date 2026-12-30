import { fireEvent, render, screen } from "@testing-library/react";
import DownloadLinks from "./DownloadLinks";

const links = ["720p", "1080p", "2160p"].map((quality) => ({
  quality,
  type: "web",
  url: `https://example.com/${quality}`,
  seeds: 1,
  peers: 2,
}));

test("renders nothing to select when there are no links", () => {
  render(<DownloadLinks />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("shows two links and copies one without triggering its row", () => {
  const writeText = jest.fn();
  const onRowClick = jest.fn();
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  try {
    render(
      <div onClick={onRowClick}>
        <DownloadLinks links={links} />
      </div>,
    );
    expect(screen.getAllByRole("button")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "1080p.WEB" }));
    expect(writeText).toHaveBeenCalledWith("https://example.com/1080p");
    expect(onRowClick).not.toHaveBeenCalled();
  } finally {
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else delete navigator.clipboard;
  }
});
