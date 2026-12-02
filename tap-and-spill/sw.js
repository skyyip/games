// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4b4327e92dce.js');self.addEventListener('install',()=>self.skipWaiting());