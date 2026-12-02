// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-904a83af11fe.js');self.addEventListener('install',()=>self.skipWaiting());