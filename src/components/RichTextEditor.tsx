import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

interface Props {
  value: string;
  onChange: (html: string) => void;
  readOnly?: boolean;
}

function buildEditorHtml(initialContent: string, readOnly: boolean): string {
  const escapedContent = initialContent
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`');

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<script src="https://cdn.jsdelivr.net/npm/@tiptap/core@2/dist/index.umd.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/@tiptap/starter-kit@2/dist/index.umd.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/@tiptap/extension-link@2/dist/index.umd.js"><\/script>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, sans-serif; font-size: 16px; color: #111; background: #fff; }
  #toolbar {
    display: ${readOnly ? 'none' : 'flex'};
    flex-wrap: wrap;
    gap: 4px;
    padding: 8px;
    border-bottom: 1px solid #e5e7eb;
    background: #f9fafb;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  #toolbar button {
    padding: 4px 8px;
    border: 1px solid #d1d5db;
    border-radius: 4px;
    background: #fff;
    font-size: 13px;
    cursor: pointer;
    color: #374151;
  }
  #toolbar button.is-active { background: #6366f1; color: #fff; border-color: #6366f1; }
  #editor {
    padding: 12px 16px;
    min-height: 200px;
    outline: none;
  }
  #editor h1 { font-size: 1.75em; font-weight: 700; margin-bottom: 8px; }
  #editor h2 { font-size: 1.4em; font-weight: 600; margin-bottom: 6px; }
  #editor h3 { font-size: 1.15em; font-weight: 600; margin-bottom: 4px; }
  #editor p { margin-bottom: 8px; line-height: 1.6; }
  #editor pre { background: #1e1e1e; color: #d4d4d4; padding: 12px; border-radius: 6px; margin-bottom: 8px; overflow-x: auto; }
  #editor code { font-family: monospace; }
  #editor a { color: #6366f1; text-decoration: underline; }
  #editor strong { font-weight: 700; }
  #editor em { font-style: italic; }
  #editor ul, #editor ol { padding-left: 24px; margin-bottom: 8px; }
<\/style>
<\/head>
<body>
<div id="toolbar">
  <button onclick="fmt('h1')" id="btn-h1">H1<\/button>
  <button onclick="fmt('h2')" id="btn-h2">H2<\/button>
  <button onclick="fmt('h3')" id="btn-h3">H3<\/button>
  <button onclick="fmt('bold')" id="btn-bold"><b>B<\/b><\/button>
  <button onclick="fmt('italic')" id="btn-italic"><i>I<\/i><\/button>
  <button onclick="fmt('code')" id="btn-code">Code<\/button>
  <button onclick="fmt('codeBlock')" id="btn-codeBlock">{ }<\/button>
  <button onclick="fmt('bulletList')" id="btn-bulletList">• List<\/button>
  <button onclick="fmt('link')" id="btn-link">Link<\/button>
<\/div>
<div id="editor" contenteditable="${readOnly ? 'false' : 'true'}"><\/div>
<script>
  var editor;
  var debounceTimer;

  function notifyChange() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function() {
      var html = editor ? editor.getHTML() : '';
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'change', html: html }));
    }, 300);
  }

  function updateToolbar() {
    if (!editor) return;
    document.getElementById('btn-bold').classList.toggle('is-active', editor.isActive('bold'));
    document.getElementById('btn-italic').classList.toggle('is-active', editor.isActive('italic'));
    document.getElementById('btn-code').classList.toggle('is-active', editor.isActive('code'));
    document.getElementById('btn-codeBlock').classList.toggle('is-active', editor.isActive('codeBlock'));
    document.getElementById('btn-h1').classList.toggle('is-active', editor.isActive('heading', { level: 1 }));
    document.getElementById('btn-h2').classList.toggle('is-active', editor.isActive('heading', { level: 2 }));
    document.getElementById('btn-h3').classList.toggle('is-active', editor.isActive('heading', { level: 3 }));
    document.getElementById('btn-bulletList').classList.toggle('is-active', editor.isActive('bulletList'));
    document.getElementById('btn-link').classList.toggle('is-active', editor.isActive('link'));
  }

  function fmt(type) {
    if (!editor) return;
    if (type === 'bold') editor.chain().focus().toggleBold().run();
    else if (type === 'italic') editor.chain().focus().toggleItalic().run();
    else if (type === 'code') editor.chain().focus().toggleCode().run();
    else if (type === 'codeBlock') editor.chain().focus().toggleCodeBlock().run();
    else if (type === 'bulletList') editor.chain().focus().toggleBulletList().run();
    else if (type === 'h1') editor.chain().focus().toggleHeading({ level: 1 }).run();
    else if (type === 'h2') editor.chain().focus().toggleHeading({ level: 2 }).run();
    else if (type === 'h3') editor.chain().focus().toggleHeading({ level: 3 }).run();
    else if (type === 'link') {
      var url = prompt('Enter URL');
      if (url) editor.chain().focus().setLink({ href: url }).run();
      else editor.chain().focus().unsetLink().run();
    }
    updateToolbar();
    notifyChange();
  }

  window.addEventListener('load', function() {
    var StarterKit = window['@tiptap/starter-kit'] ? window['@tiptap/starter-kit'].StarterKit : (window.StarterKit || {});
    var Link = window['@tiptap/extension-link'] ? window['@tiptap/extension-link'].Link : (window.Link || {});
    var Core = window['@tiptap/core'];
    var Editor = Core ? Core.Editor : window.Editor;

    if (!Editor) {
      document.getElementById('editor').innerHTML = '<p style="color:red">Editor failed to load. Check network connectivity.</p>';
      return;
    }

    editor = new Editor({
      element: document.getElementById('editor'),
      extensions: [StarterKit, Link.configure({ openOnClick: false })],
      content: \`${escapedContent}\`,
      editable: ${readOnly ? 'false' : 'true'},
      onUpdate: function() { notifyChange(); updateToolbar(); },
      onSelectionUpdate: function() { updateToolbar(); },
    });
  });
<\/script>
<\/body>
<\/html>`;
}

export function RichTextEditor({ value, onChange, readOnly = false }: Props) {
  const webViewRef = useRef<WebView>(null);

  function handleMessage(event: WebViewMessageEvent) {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'change') {
        onChange(msg.html);
      }
    } catch {
      // ignore malformed messages
    }
  }

  const html = buildEditorHtml(value, readOnly);

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html }}
        onMessage={handleMessage}
        scrollEnabled
        keyboardDisplayRequiresUserAction={false}
        style={styles.webView}
        originWhitelist={['*']}
        javaScriptEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webView: { flex: 1, backgroundColor: '#fff' },
});
