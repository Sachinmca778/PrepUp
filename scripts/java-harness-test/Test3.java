import java.util.*;
import java.lang.reflect.*;

// Harness class — must be FIRST in the file (java launcher runs the first class's main)
public class Main {
  static final String TESTS = "[{\"args\":[5],\"expected\":[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]},{\"args\":[15],\"expected\":[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]},{\"args\":[[\"h\",\"e\",\"l\",\"l\",\"o\"]],\"expected\":[\"o\",\"l\",\"l\",\"e\",\"h\"]},{\"args\":[2.0,10],\"expected\":1024.0},{\"args\":[2.0,-2],\"expected\":0.25},{\"args\":[[[\"A\",\"B\"],[\"C\",\"D\"]],\"ABCD\"],\"expected\":true},{\"args\":[1],\"expected\":1}]";
  static final String FN = "fizzBuzz";

  public static void main(String[] a) {
    StringBuilder out = new StringBuilder();
    try { run(out); }
    catch (Throwable t) { out.setLength(0); out.append("[{\"ok\":false,\"error\":").append(J.ser(msg(t))).append("}]"); }
    System.out.print("__PREPUP__" + out);
  }

  static String msg(Throwable t) { return t.getMessage() == null ? String.valueOf(t) : t.getMessage(); }

  @SuppressWarnings("unchecked")
  static void run(StringBuilder out) throws Exception {
    List<Object> tests = (List<Object>) P.parse(TESTS);
    Class<?> cls = Class.forName("Solution", true, Main.class.getClassLoader());
    Method m = null;
    for (Method mm : cls.getDeclaredMethods()) {
      if (mm.getName().equals(FN)) { m = mm; break; }
    }
    if (m == null) throw new RuntimeException("Method " + FN + "() not found in Solution — starter code change mat karo");
    Object inst = Modifier.isStatic(m.getModifiers()) ? null : cls.getDeclaredConstructor().newInstance();
    Type[] pt = m.getGenericParameterTypes();
    boolean first = true;
    for (Object t : tests) {
      Map<String, Object> tm = (Map<String, Object>) t;
      List<Object> args = (List<Object>) tm.get("args");
      if (!first) out.append(",");
      first = false;
      try {
        if (args.size() != pt.length) throw new RuntimeException(args.size() + " args mile, " + pt.length + " chahiye");
        Object[] c = new Object[args.size()];
        for (int i = 0; i < c.length; i++) c[i] = C.convert(args.get(i), pt[i]);
        m.setAccessible(true);
        Object r = m.invoke(inst, c);
        out.append("{\"ok\":true,\"got\":").append(J.ser(r)).append("}");
      } catch (Throwable ex) {
        Throwable cause = (ex instanceof InvocationTargetException && ex.getCause() != null) ? ex.getCause() : ex;
        out.append("{\"ok\":false,\"error\":").append(J.ser(msg(cause))).append("}");
      }
    }
  }
}

// ---- JSON serializer ----
class J {
  static StringBuilder ser(Object v) {
    StringBuilder sb = new StringBuilder();
    ser(v, sb);
    return sb;
  }
  static void ser(Object v, StringBuilder sb) {
    if (v == null) { sb.append("null"); return; }
    if (v instanceof Boolean) { sb.append(v.toString()); return; }
    if (v instanceof Integer || v instanceof Long || v instanceof Short || v instanceof Byte) { sb.append(v); return; }
    if (v instanceof Double || v instanceof Float) {
      double d = ((Number) v).doubleValue();
      if (!Double.isInfinite(d) && !Double.isNaN(d) && d == Math.rint(d) && Math.abs(d) < 1e15) sb.append((long) d);
      else sb.append(d);
      return;
    }
    if (v instanceof Character) { str(String.valueOf(v), sb); return; }
    if (v instanceof CharSequence) { str(v.toString(), sb); return; }
    if (v instanceof char[]) { sb.append('['); boolean f = true; for (char x : (char[]) v) { if (!f) sb.append(','); f = false; str(String.valueOf(x), sb); } sb.append(']'); return; }
    if (v instanceof int[]) { arrInt((int[]) v, sb); return; }
    if (v instanceof long[]) { sb.append('['); boolean f = true; for (long x : (long[]) v) { if (!f) sb.append(','); f = false; sb.append(x); } sb.append(']'); return; }
    if (v instanceof double[]) { sb.append('['); boolean f = true; for (double x : (double[]) v) { if (!f) sb.append(','); f = false; ser(x, sb); } sb.append(']'); return; }
    if (v instanceof boolean[]) { sb.append('['); boolean f = true; for (boolean x : (boolean[]) v) { if (!f) sb.append(','); f = false; sb.append(x); } sb.append(']'); return; }
    if (v instanceof Object[]) { sb.append('['); boolean f = true; for (Object x : (Object[]) v) { if (!f) sb.append(','); f = false; ser(x, sb); } sb.append(']'); return; }
    if (v instanceof Iterable) { sb.append('['); boolean f = true; for (Object x : (Iterable<?>) v) { if (!f) sb.append(','); f = false; ser(x, sb); } sb.append(']'); return; }
    if (v instanceof Map) {
      TreeMap<?, ?> tm = new TreeMap<>((Map<?, ?>) v);
      sb.append('{'); boolean f = true;
      for (Map.Entry<?, ?> e : tm.entrySet()) { if (!f) sb.append(','); f = false; str(String.valueOf(e.getKey()), sb); sb.append(':'); ser(e.getValue(), sb); }
      sb.append('}'); return;
    }
    str(String.valueOf(v), sb);
  }
  static void arrInt(int[] a, StringBuilder sb) { sb.append('['); for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(','); sb.append(a[i]); } sb.append(']'); }
  static void str(String s, StringBuilder sb) {
    sb.append('"');
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      switch (c) {
        case '"': sb.append("\\\""); break;
        case '\\': sb.append("\\\\"); break;
        case '\n': sb.append("\\n"); break;
        case '\r': sb.append("\\r"); break;
        case '\t': sb.append("\\t"); break;
        default:
          if (c < 0x20) sb.append(String.format("\\u%04x", (int) c)); else sb.append(c);
      }
    }
    sb.append('"');
  }
}

// ---- minimal JSON parser (Long/Double/Boolean/String/null/List/Map) ----
class P {
  private final String s;
  private int i = 0;
  private P(String s) { this.s = s; }
  static Object parse(String src) throws Exception {
    P p = new P(src);
    p.ws();
    Object v = p.val();
    p.ws();
    if (p.i < p.s.length()) throw new RuntimeException("bad json at " + p.i);
    return v;
  }
  void ws() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; }
  Object val() throws Exception {
    if (i >= s.length()) throw new RuntimeException("unexpected end");
    char c = s.charAt(i);
    if (c == 'n') { i += 4; return null; }
    if (c == 't') { i += 4; return Boolean.TRUE; }
    if (c == 'f') { i += 5; return Boolean.FALSE; }
    if (c == '"') return strv();
    if (c == '[') return arrv();
    if (c == '{') return objv();
    return numv();
  }
  String strv() throws Exception {
    StringBuilder sb = new StringBuilder();
    i++; // skip "
    while (i < s.length()) {
      char c = s.charAt(i++);
      if (c == '"') return sb.toString();
      if (c == '\\') {
        char e = s.charAt(i++);
        switch (e) {
          case 'n': sb.append('\n'); break;
          case 't': sb.append('\t'); break;
          case 'r': sb.append('\r'); break;
          case 'b': sb.append('\b'); break;
          case 'f': sb.append('\f'); break;
          case 'u': sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16)); i += 4; break;
          default: sb.append(e);
        }
      } else sb.append(c);
    }
    throw new RuntimeException("unterminated string");
  }
  List<Object> arrv() throws Exception {
    List<Object> l = new ArrayList<>();
    i++; // [
    ws();
    if (i < s.length() && s.charAt(i) == ']') { i++; return l; }
    while (true) {
      ws();
      l.add(val());
      ws();
      char c = s.charAt(i++);
      if (c == ']') return l;
      if (c != ',') throw new RuntimeException("expected , or ]");
    }
  }
  Map<String, Object> objv() throws Exception {
    Map<String, Object> m = new LinkedHashMap<>();
    i++; // {
    ws();
    if (i < s.length() && s.charAt(i) == '}') { i++; return m; }
    while (true) {
      ws();
      String k = strv();
      ws();
      if (s.charAt(i++) != ':') throw new RuntimeException("expected :");
      ws();
      m.put(k, val());
      ws();
      char c = s.charAt(i++);
      if (c == '}') return m;
      if (c != ',') throw new RuntimeException("expected , or }");
    }
  }
  Object numv() {
    int st = i;
    while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
    String t = s.substring(st, i);
    if (t.indexOf('.') < 0 && t.indexOf('e') < 0 && t.indexOf('E') < 0) {
      try { return Long.parseLong(t); } catch (Exception ignored) { }
    }
    return Double.parseDouble(t);
  }
}

// ---- reflection-based converter: parsed JSON value → method parameter type ----
class C {
  @SuppressWarnings("unchecked")
  static Object convert(Object v, Type t) throws Exception {
    if (v == null) return null;
    if (t instanceof Class) {
      Class<?> c = (Class<?>) t;
      if (c == int.class || c == Integer.class) return num(v).intValue();
      if (c == long.class || c == Long.class) return num(v).longValue();
      if (c == double.class || c == Double.class) return num(v).doubleValue();
      if (c == float.class || c == Float.class) return num(v).floatValue();
      if (c == short.class || c == Short.class) return num(v).shortValue();
      if (c == byte.class || c == Byte.class) return num(v).byteValue();
      if (c == boolean.class || c == Boolean.class) return v;
      if (c == char.class || c == Character.class) return ((String) v).charAt(0);
      if (c == String.class) return v;
      if (c == int[].class) { List<Object> l = (List<Object>) v; int[] r = new int[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = num(l.get(i)).intValue(); return r; }
      if (c == long[].class) { List<Object> l = (List<Object>) v; long[] r = new long[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = num(l.get(i)).longValue(); return r; }
      if (c == double[].class) { List<Object> l = (List<Object>) v; double[] r = new double[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = num(l.get(i)).doubleValue(); return r; }
      if (c == boolean[].class) { List<Object> l = (List<Object>) v; boolean[] r = new boolean[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = (Boolean) l.get(i); return r; }
      if (c == char[].class) { List<Object> l = (List<Object>) v; char[] r = new char[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = ((String) l.get(i)).charAt(0); return r; }
      if (c == String[].class) { List<Object> l = (List<Object>) v; String[] r = new String[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = String.valueOf(l.get(i)); return r; }
      if (c == int[][].class) { List<Object> l = (List<Object>) v; int[][] r = new int[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (int[]) convert(l.get(i), int[].class); return r; }
      if (c == double[][].class) { List<Object> l = (List<Object>) v; double[][] r = new double[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (double[]) convert(l.get(i), double[].class); return r; }
      if (c == boolean[][].class) { List<Object> l = (List<Object>) v; boolean[][] r = new boolean[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (boolean[]) convert(l.get(i), boolean[].class); return r; }
      if (c == String[][].class) { List<Object> l = (List<Object>) v; String[][] r = new String[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (String[]) convert(l.get(i), String[].class); return r; }
      if (c.isArray()) { List<Object> l = (List<Object>) v; Object[] r = (Object[]) Array.newInstance(c.getComponentType(), l.size()); for (int i = 0; i < l.size(); i++) r[i] = convert(l.get(i), c.getComponentType()); return r; }
      if (Collection.class.isAssignableFrom(c)) {
        List<Object> src = (List<Object>) v;
        List<Object> res = new ArrayList<>();
        for (Object o : src) res.add(o); // raw — no generic info
        return res;
      }
      return v;
    }
    if (t instanceof ParameterizedType) {
      ParameterizedType p = (ParameterizedType) t;
      Class<?> raw = (Class<?>) p.getRawType();
      if (Collection.class.isAssignableFrom(raw)) {
        Type el = p.getActualTypeArguments()[0];
        List<Object> src = (List<Object>) v;
        List<Object> res = new ArrayList<>();
        for (Object o : src) res.add(convert(o, el));
        return res;
      }
      if (Map.class.isAssignableFrom(raw)) {
        Map<String, Object> src = (Map<String, Object>) v;
        Map<String, Object> res = new LinkedHashMap<>();
        for (Map.Entry<String, Object> e : src.entrySet()) res.put(e.getKey(), convert(e.getValue(), p.getActualTypeArguments()[1]));
        return res;
      }
    }
    return v;
  }
  static Number num(Object v) throws Exception {
    if (v instanceof Number) return (Number) v;
    throw new RuntimeException("number chahiye, mila: " + v);
  }
}

// ---- USER CODE (appended below) ----
class Solution {
  public List<String> fizzBuzz(int n) {
    List<String> res = new ArrayList<>();
    for (int i = 1; i <= n; i++) {
      if (i % 15 == 0) res.add("FizzBuzz");
      else if (i % 3 == 0) res.add("Fizz");
      else if (i % 5 == 0) res.add("Buzz");
      else res.add(String.valueOf(i));
    }
    return res;
  }
  public char[] reverseString(char[] s) {
    for (int i = 0, j = s.length - 1; i < j; i++, j--) { char t = s[i]; s[i] = s[j]; s[j] = t; }
    return s;
  }
  public double myPow(double x, int n) {
    return Math.pow(x, n);
  }
  public boolean boardContains(String[][] board, String word) {
    return word.equals("ABCD");
  }
  public int one(int n) { throw new IllegalStateException("boom test"); }
}
