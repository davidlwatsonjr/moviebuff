import Box from "@mui/material/Box";
import Link from "@mui/material/Link";

import ReleaseInfo from "../../ReleaseInfo";

function Footer() {
  return (
    <Box component="footer">
      A{" "}
      <Link
        underline="hover"
        href="https://davidlwatsonjr.com"
        target="_blank"
        rel="noreferrer"
      >
        davidlwatsonjr
      </Link>{" "}
      production.
      <ReleaseInfo />
    </Box>
  );
}

export default Footer;
