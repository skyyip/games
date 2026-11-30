// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-67b36afeff4e.js');self.addEventListener('install',()=>self.skipWaiting());