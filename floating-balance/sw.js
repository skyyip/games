// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-95779b017505.js');self.addEventListener('install',()=>self.skipWaiting());