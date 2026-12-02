// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-583c70d4265d.js');self.addEventListener('install',()=>self.skipWaiting());