// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ee12cef10659.js');self.addEventListener('install',()=>self.skipWaiting());