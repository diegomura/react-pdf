---
'@react-pdf/layout': patch
---

fix: paint elements with a higher `zIndex` above their siblings instead of below them. Documents that reversed their `zIndex` values to work around this need to use normal values again. Check any `zIndex` you set to get a particular result with the old order: the highest value is now on top, including between negative values
