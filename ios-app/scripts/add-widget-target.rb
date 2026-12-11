# Adds the SpareWidgets WidgetKit extension target to App.xcodeproj (idempotent).
require 'xcodeproj'
proj_path = File.expand_path('../ios/App/App.xcodeproj', __dir__)
project = Xcodeproj::Project.open(proj_path)
app = project.targets.find { |t| t.name == 'App' }
app.build_configurations.each { |c| c.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'App/App.entitlements' }
if project.targets.any? { |t| t.name == 'SpareWidgets' }
  puts 'SpareWidgets already present'
  project.save
  exit 0
end
ext = project.new_target(:app_extension, 'SpareWidgets', :ios, '16.0', nil, :swift)
group = project.main_group.find_subpath('SpareWidgets', true)
group.set_source_tree('<group>'); group.set_path('SpareWidgets')
src = group.new_reference('SpareWidgets.swift')
group.new_reference('Info.plist')
group.new_reference('SpareWidgets.entitlements')
ext.add_file_references([src])
%w[WidgetKit SwiftUI].each do |fw|
  ref = project.frameworks_group.new_file("System/Library/Frameworks/#{fw}.framework", :sdk_root)
  ext.frameworks_build_phase.add_file_reference(ref)
end
ext.build_configurations.each do |c|
  s = c.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.setongames.spare.widgets'
  s['PRODUCT_NAME'] = '$(TARGET_NAME)'
  s['INFOPLIST_FILE'] = 'SpareWidgets/Info.plist'
  s['CODE_SIGN_ENTITLEMENTS'] = 'SpareWidgets/SpareWidgets.entitlements'
  s['IPHONEOS_DEPLOYMENT_TARGET'] = '16.0'
  s['TARGETED_DEVICE_FAMILY'] = '1,2'
  s['SWIFT_VERSION'] = '5.0'
  s['MARKETING_VERSION'] = '1.11'
  s['CURRENT_PROJECT_VERSION'] = '1'
  s['SKIP_INSTALL'] = 'YES'
  s['GENERATE_INFOPLIST_FILE'] = 'NO'
  s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  s['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
  s['CODE_SIGN_STYLE'] = 'Automatic'
end
# Embed the extension in the app (PlugIns) and build it first.
app.add_dependency(ext)
embed = app.copy_files_build_phases.find { |p| p.name == 'Embed Foundation Extensions' } || app.new_copy_files_build_phase('Embed Foundation Extensions')
embed.symbol_dst_subfolder_spec = :plug_ins
bf = embed.add_file_reference(ext.product_reference, true)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
project.save
puts 'SpareWidgets added'
