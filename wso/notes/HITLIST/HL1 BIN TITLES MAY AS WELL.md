version 20261231_1

## = BIN TITLES 
## DESC: note:may as well do titles on things to get the free fall back. This can be LUTTED, but check if it collides with native tool tips, and if it does capitalize on that. Always prefer builtin


STATUS: NOT PROCEEDING

I want to control tooltips and I dont want tool tips on everything

I may resort to titles for some things or change my mind later

This path requires me to be aware of aria requirements and behaviours, like the bug that triggered this investigation, Aria saying list on the basemap

## TEST PASS LOOKS LIKE
Browser tooltips not interfering with my tooltips
Browser tooltips where i have none set

## TEST FAIL LOOKS LIKE
any weirdness

## Havent TRIED but it was proposed
BIN TITLES	Free native tooltip fallback	Add title="${t.tooltip}" to the makeItems template alongside aria-describedby

```js
const describedBy = t.tooltip ? ` aria-describedby="TT-${fn}"` : '';
```

## FIX


  
