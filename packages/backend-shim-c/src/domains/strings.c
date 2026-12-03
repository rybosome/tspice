#include "tspice_backend_shim.h"
#include "SpiceUsr.h"
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <limits.h>
#include <string.h>

static int tspice_string_invalid_arg(char *err, int errMaxBytes) {
  tspice_clear_last_error_buffers();
  if (err && errMaxBytes > 0) {
    strncpy(err, "Invalid CSPICE string buffer or byte value", (size_t)errMaxBytes - 1);
    err[errMaxBytes - 1] = '\0';
  }
  return 1;
}

static int tspice_string_valid(const char *s) {
  return s && strlen(s) < INT_MAX;
}

// For a valid HEX mantissa of at most 31 digits, its magnitude is zero
// or between 16^-31 and 1 (inclusive after rounding). Beyond +/-1024
// base-16 places, binary64 has already overflowed or underflowed. Bound
// the actual N0067 loop, including its unsafe signed endpoint increments,
// without changing malformed mantissas/exponents or toolkit diagnostics.
static const char *bounded_hx2dp_input(const char *input, char bounded[40]) {
  const char *start = input;
  while (*start == ' ') ++start;
  const char *p = start;
  if (*p == '+' || *p == '-') ++p;
  const char *digits = p;
  while ((*p >= '0' && *p <= '9') || (*p >= 'a' && *p <= 'f') || (*p >= 'A' && *p <= 'F')) ++p;
  if (p - digits > 31 || *p != '^') return input;
  const size_t prefix = (size_t)(++p - start);
  while (*p == ' ') ++p;
  const int negative = *p == '-';
  if (*p == '+' || negative) ++p;
  const uint32_t limit = negative ? UINT32_C(2147483648) : UINT32_C(2147483647);
  uint32_t magnitude = 0;
  for (; *p && *p != ' '; ++p) {
    unsigned digit;
    if (*p >= '0' && *p <= '9') digit = (unsigned)(*p - '0');
    else if (*p >= 'a' && *p <= 'f') digit = (unsigned)(*p - 'a') + 10;
    else if (*p >= 'A' && *p <= 'F') digit = (unsigned)(*p - 'A') + 10;
    else return input;
    if (magnitude > (limit - digit) / 16) return input;
    magnitude = magnitude * 16 + digit;
  }
  while (*p == ' ') ++p;
  if (*p || magnitude <= 1024) return input;
  memcpy(bounded, start, prefix);
  strcpy(bounded + prefix, negative ? "-400" : "400");
  return bounded;
}

// INTTXT negates its signed input. REPMCT/REPMOT call INTTXT only
// after the C wrapper's early exits, case validation, and marker match.
static int unsafe_word_integer(const char *input, const char *marker, int value, int rtcase, int lenout) {
  if (value != INT_MIN || lenout < 2 || !*input || !strchr("UuLlCc", rtcase) || !rtcase) return 0;
  while (*marker == ' ') ++marker;
  size_t length = strlen(marker);
  while (length && marker[length-1] == ' ') --length;
  if (!length) return 0;
  const size_t bytes = strlen(input);
  if (length > bytes) return 0;
  for (size_t i = 0; i <= bytes - length; ++i) {
    if (memcmp(input + i, marker, length) == 0) return 1;
  }
  return 0;
}

int tspice_dp2hx(double value, int lenout, char *text, int *size, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!isfinite(value) || !text || !size) return tspice_string_invalid_arg(err, errMaxBytes);
  dp2hx_c(value, lenout, text, size);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_hx2dp(const char *input, int lenout, double *number, int *error, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !number || !error || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  char bounded[40];
  hx2dp_c(bounded_hx2dp_input(input, bounded), lenout, number, error, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_prsdp(const char *input, double *number, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !number) return tspice_string_invalid_arg(err, errMaxBytes);
  prsdp_c(input, number);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_prsint(const char *input, int *number, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !number) return tspice_string_invalid_arg(err, errMaxBytes);
  prsint_c(input, number);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_repmc(const char *input, const char *marker, const char *value, int lenout, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !tspice_string_valid(marker) || !tspice_string_valid(value) || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  const size_t extra = strlen(value) ? strlen(value) : 1;
  if (strlen(input) > (size_t)INT_MAX - extra - 1) return tspice_string_invalid_arg(err, errMaxBytes);
  repmc_c(input, marker, value, lenout, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_repmct(const char *input, const char *marker, int value, int rtcase, int lenout, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !tspice_string_valid(marker) || (rtcase < 0 || rtcase > 127) || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  if (unsafe_word_integer(input, marker, value, rtcase, lenout)) {
    tspice_string_invalid_arg(err, errMaxBytes);
    if (err && errMaxBytes > 0) snprintf(err, (size_t)errMaxBytes, "N0067 integer word conversion cannot negate INT32_MIN");
    return 1;
  }
  const size_t extra = 145;
  if (strlen(input) > (size_t)INT_MAX - extra - 1) return tspice_string_invalid_arg(err, errMaxBytes);
  repmct_c(input, marker, value, (SpiceChar)rtcase, lenout, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_repmd(const char *input, const char *marker, double value, int sigdig, int lenout, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !tspice_string_valid(marker) || !isfinite(value) || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  const size_t extra = 23;
  if (strlen(input) > (size_t)INT_MAX - extra - 1) return tspice_string_invalid_arg(err, errMaxBytes);
  repmd_c(input, marker, value, sigdig, lenout, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_repmf(const char *input, const char *marker, double value, int sigdig, int format, int lenout, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !tspice_string_valid(marker) || !isfinite(value) || (format < 0 || format > 127) || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  const size_t extra = 56;
  if (strlen(input) > (size_t)INT_MAX - extra - 1) return tspice_string_invalid_arg(err, errMaxBytes);
  repmf_c(input, marker, value, sigdig, (SpiceChar)format, lenout, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_repmi(const char *input, const char *marker, int value, int lenout, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !tspice_string_valid(marker) || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  const size_t extra = 11;
  if (strlen(input) > (size_t)INT_MAX - extra - 1) return tspice_string_invalid_arg(err, errMaxBytes);
  repmi_c(input, marker, value, lenout, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_repml(const char *input, const char *marker, int value, int rtcase, int lenout, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !tspice_string_valid(marker) || (value != 0 && value != 1) || (rtcase < 0 || rtcase > 127) || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  const size_t extra = 5;
  if (strlen(input) > (size_t)INT_MAX - extra - 1) return tspice_string_invalid_arg(err, errMaxBytes);
  repml_c(input, marker, value, (SpiceChar)rtcase, lenout, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_repmot(const char *input, const char *marker, int value, int rtcase, int lenout, char *text, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!tspice_string_valid(input) || !tspice_string_valid(marker) || (rtcase < 0 || rtcase > 127) || !text) return tspice_string_invalid_arg(err, errMaxBytes);
  if (unsafe_word_integer(input, marker, value, rtcase, lenout)) {
    tspice_string_invalid_arg(err, errMaxBytes);
    if (err && errMaxBytes > 0) snprintf(err, (size_t)errMaxBytes, "N0067 integer word conversion cannot negate INT32_MIN");
    return 1;
  }
  const size_t extra = 147;
  if (strlen(input) > (size_t)INT_MAX - extra - 1) return tspice_string_invalid_arg(err, errMaxBytes);
  repmot_c(input, marker, value, (SpiceChar)rtcase, lenout, text);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_cmprss(int delim, int n, const char *input, int lenout, char *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(input) || delim < 0 || delim > 127) return tspice_string_invalid_arg(err, errMaxBytes);
  cmprss_c((SpiceChar)delim, (SpiceInt)n, input, (SpiceInt)lenout, out);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_eqstr(const char *a, const char *b, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(a) || !tspice_string_valid(b)) return tspice_string_invalid_arg(err, errMaxBytes);
  *out = eqstr_c(a, b) ? 1 : 0;
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_iswhsp(const char *input, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(input)) return tspice_string_invalid_arg(err, errMaxBytes);
  *out = iswhsp_c(input) ? 1 : 0;
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_lastnb(const char *input, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(input)) return tspice_string_invalid_arg(err, errMaxBytes);
  *out = lastnb_c(input);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_lcase(char *input, int lenout, char *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(input)) return tspice_string_invalid_arg(err, errMaxBytes);
  lcase_c(input, (SpiceInt)lenout, out);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_ucase(char *input, int lenout, char *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(input)) return tspice_string_invalid_arg(err, errMaxBytes);
  ucase_c(input, (SpiceInt)lenout, out);
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_matchi(const char *input, const char *templ, int wstr, int wchr, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(input) || !tspice_string_valid(templ) || wstr < 0 || wstr > 127 || wchr < 0 || wchr > 127) return tspice_string_invalid_arg(err, errMaxBytes);
  *out = matchi_c(input, templ, (SpiceChar)wstr, (SpiceChar)wchr) ? 1 : 0;
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_matchw(const char *input, const char *templ, int wstr, int wchr, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = '\0';
  if (!out || !tspice_string_valid(input) || !tspice_string_valid(templ) || wstr < 0 || wstr > 127 || wchr < 0 || wchr > 127) return tspice_string_invalid_arg(err, errMaxBytes);
  *out = matchw_c(input, templ, (SpiceChar)wstr, (SpiceChar)wchr) ? 1 : 0;
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

// Each N0067 position wrapper converts start to Fortran indexing by adding
// one. Both INT_MAX and INT_MAX-1 are past every possible last candidate
// (the payload and NUL together must fit SpiceInt). Use the latter carrier
// only for INT_MAX, retaining the canonical forward and reverse searches.
static int search_start(int start) {
  return start == INT_MAX ? INT_MAX - 1 : start;
}

static int search_result(int result, int *out, char *err, int errMaxBytes) {
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  *out = result;
  return 0;
}

int tspice_cpos(const char *text, const char *chars, int start, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!out || !tspice_string_valid(text) || !tspice_string_valid(chars))
    return tspice_string_invalid_arg(err, errMaxBytes);
  const int result = cpos_c(text, chars, search_start(start));
  return search_result(result, out, err, errMaxBytes);
}

int tspice_cposr(const char *text, const char *chars, int start, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!out || !tspice_string_valid(text) || !tspice_string_valid(chars))
    return tspice_string_invalid_arg(err, errMaxBytes);
  const int result = cposr_c(text, chars, search_start(start));
  return search_result(result, out, err, errMaxBytes);
}

int tspice_ncpos(const char *text, const char *chars, int start, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!out || !tspice_string_valid(text) || !tspice_string_valid(chars))
    return tspice_string_invalid_arg(err, errMaxBytes);
  const int result = ncpos_c(text, chars, search_start(start));
  return search_result(result, out, err, errMaxBytes);
}

int tspice_ncposr(const char *text, const char *chars, int start, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!out || !tspice_string_valid(text) || !tspice_string_valid(chars))
    return tspice_string_invalid_arg(err, errMaxBytes);
  const int result = ncposr_c(text, chars, search_start(start));
  return search_result(result, out, err, errMaxBytes);
}

int tspice_pos(const char *text, const char *substr, int start, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!out || !tspice_string_valid(text) || !tspice_string_valid(substr))
    return tspice_string_invalid_arg(err, errMaxBytes);
  const int result = pos_c(text, substr, search_start(start));
  return search_result(result, out, err, errMaxBytes);
}

int tspice_posr(const char *text, const char *substr, int start, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!out || !tspice_string_valid(text) || !tspice_string_valid(substr))
    return tspice_string_invalid_arg(err, errMaxBytes);
  const int result = posr_c(text, substr, search_start(start));
  return search_result(result, out, err, errMaxBytes);
}

int tspice_esrchc(const char *value, int count, int width, const char *rows, int *out, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!out || !tspice_string_valid(value) || !rows || count < 0 || width < 2 || count > INT_MAX / width)
    return tspice_string_invalid_arg(err, errMaxBytes);
  // ESRCHC uses signed row offsets and EQSTR reads each row as a C string.
  for (int i = 0; i < count; i++)
    if (!memchr(rows + i * width, 0, (size_t)width))
      return tspice_string_invalid_arg(err, errMaxBytes);
  return search_result(esrchc_c(value, count, width, rows), out, err, errMaxBytes);
}

// The translated parsers advance their one-based cursor as far as length+2.
static int token_input_valid(const char *input) {
  return input && strlen(input) <= INT_MAX - 2;
}

static int finish_token_call(char *err, int errMaxBytes) {
  if (failed_c()) {
    tspice_get_spice_error_message_and_reset(err, errMaxBytes);
    return 1;
  }
  return 0;
}

int tspice_nextwd(const char *input, int nexlen, int reslen, char *next, char *rest, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(input) || !next || !rest) return tspice_string_invalid_arg(err, errMaxBytes);
  nextwd_c(input, nexlen, reslen, next, rest);
  return finish_token_call(err, errMaxBytes);
}

int tspice_nthwd(const char *input, int nth, int worlen, char *word, int *loc, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(input) || !word || !loc) return tspice_string_invalid_arg(err, errMaxBytes);
  // Every accepted byte string has fewer than INT_MAX words.
  nthwd_c(input, nth == INT_MAX ? -1 : nth, worlen, word, loc);
  return finish_token_call(err, errMaxBytes);
}

int tspice_lparse(const char *list, const char *delim, int nmax, int itemln, int *n, char *items, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(list) || !tspice_string_valid(delim) || !n || !items ||
      (nmax > 0 && itemln >= 2 && nmax > INT_MAX / itemln)) return tspice_string_invalid_arg(err, errMaxBytes);
  lparse_c(list, delim, nmax, itemln, n, items);
  return finish_token_call(err, errMaxBytes);
}

int tspice_lparsm(const char *list, const char *delims, int nmax, int itemln, int *n, char *items, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(list) || !tspice_string_valid(delims) || !n || !items ||
      (nmax > 0 && itemln >= 2 && nmax > INT_MAX / itemln)) return tspice_string_invalid_arg(err, errMaxBytes);
  lparsm_c(list, delims, nmax, itemln, n, items);
  return finish_token_call(err, errMaxBytes);
}

int tspice_lx4dec(const char *input, int first, double *last, int *nchar, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(input) || !last || !nchar) return tspice_string_invalid_arg(err, errMaxBytes);
  // Map out-of-bounds starts before N0067's signed one-based conversion.
  const int safe = first < 0 || (size_t)first >= strlen(input) ? -1 : first;
  int end = safe - 1;
  int count = 0;
  lx4dec_c(input, safe, &end, &count);
  *nchar = count;
  *last = safe != first && *input ? (double)first - 1.0 : (double)end;
  return finish_token_call(err, errMaxBytes);
}

int tspice_lx4num(const char *input, int first, double *last, int *nchar, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(input) || !last || !nchar) return tspice_string_invalid_arg(err, errMaxBytes);
  // Map out-of-bounds starts before N0067's signed one-based conversion.
  const int safe = first < 0 || (size_t)first >= strlen(input) ? -1 : first;
  int end = safe - 1;
  int count = 0;
  lx4num_c(input, safe, &end, &count);
  *nchar = count;
  *last = safe != first && *input ? (double)first - 1.0 : (double)end;
  return finish_token_call(err, errMaxBytes);
}

int tspice_lx4sgn(const char *input, int first, double *last, int *nchar, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(input) || !last || !nchar) return tspice_string_invalid_arg(err, errMaxBytes);
  // Map out-of-bounds starts before N0067's signed one-based conversion.
  const int safe = first < 0 || (size_t)first >= strlen(input) ? -1 : first;
  int end = safe - 1;
  int count = 0;
  lx4sgn_c(input, safe, &end, &count);
  *nchar = count;
  *last = safe != first && *input ? (double)first - 1.0 : (double)end;
  return finish_token_call(err, errMaxBytes);
}

int tspice_lx4uns(const char *input, int first, double *last, int *nchar, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(input) || !last || !nchar) return tspice_string_invalid_arg(err, errMaxBytes);
  // Map out-of-bounds starts before N0067's signed one-based conversion.
  const int safe = first < 0 || (size_t)first >= strlen(input) ? -1 : first;
  // LX4UNS leaves both outputs untouched for the empty input. Seed its specified miss.
  int end = safe - 1;
  int count = 0;
  lx4uns_c(input, safe, &end, &count);
  *nchar = count;
  *last = safe != first ? (double)first - 1.0 : (double)end;
  return finish_token_call(err, errMaxBytes);
}

int tspice_lxqstr(const char *input, int qchar, int first, double *last, int *nchar, char *err, int errMaxBytes) {
  if (tspice_begin_scientific_call(err, errMaxBytes)) return 1;
  if (err && errMaxBytes > 0) err[0] = 0;
  if (!token_input_valid(input) || !last || !nchar || qchar < 0 || qchar > 127) return tspice_string_invalid_arg(err, errMaxBytes);
  // Map out-of-bounds starts before N0067's signed one-based conversion.
  const int safe = first < 0 || (size_t)first >= strlen(input) ? -1 : first;
  int end = safe - 1;
  int count = 0;
  lxqstr_c(input, (SpiceChar)qchar, safe, &end, &count);
  *nchar = count;
  *last = safe != first ? (double)first - 1.0 : (double)end;
  return finish_token_call(err, errMaxBytes);
}
