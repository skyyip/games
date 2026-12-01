// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-674c549eccf8.js');self.addEventListener('install',()=>self.skipWaiting());