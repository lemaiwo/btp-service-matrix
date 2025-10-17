"use strict";

sap.ui.define(["sap/ui/core/mvc/Controller", "sap/ui/core/UIComponent", "sap/ui/core/routing/History", "sap/ui/core/Fragment", "sap/ui/core/BusyIndicator"], function (Controller, UIComponent, History, Fragment, BusyIndicator) {
  "use strict";

  let _fragments = {};

  /**
   * @namespace recap.capadvancedprogrammingmodel.btpservices.controller
   */
  const BaseController = Controller.extend("recap.capadvancedprogrammingmodel.btpservices.controller.BaseController", {
    /**
     * Convenience method for accessing the component of the controller's view.
     * @returns The component of the controller's view
     */
    getOwnerComponent: function _getOwnerComponent() {
      return Controller.prototype.getOwnerComponent.call(this);
    },
    /**
     * Convenience method to get the components' router instance.
     * @returns The router instance
     */
    getRouter: function _getRouter() {
      return UIComponent.getRouterFor(this);
    },
    /**
     * Convenience method for getting the i18n resource bundle of the component.
     * @returns The i18n resource bundle of the component
     */
    getResourceBundle: function _getResourceBundle() {
      const oModel = this.getOwnerComponent().getModel("i18n");
      return oModel.getResourceBundle();
    },
    /**
     * Convenience method for getting the view model by name in every controller of the application.
     * @param [sName] The model name
     * @returns The model instance
     */
    getModel: function _getModel(sName) {
      return this.getView().getModel(sName);
    },
    /**
     * Convenience method for setting the view model in every controller of the application.
     * @param oModel The model instance
     * @param [sName] The model name
     * @returns The current base controller instance
     */
    setModel: function _setModel(oModel, sName) {
      this.getView().setModel(oModel, sName);
      return this;
    },
    /**
     * Convenience method for triggering the navigation to a specific target.
     * @public
     * @param sName Target name
     * @param [oParameters] Navigation parameters
     * @param [bReplace] Defines if the hash should be replaced (no browser history entry) or set (browser history entry)
     */
    navTo: function _navTo(sName, oParameters, bReplace) {
      this.getRouter().navTo(sName, oParameters, undefined, bReplace);
    },
    /**
     * Convenience event handler for navigating back.
     * It there is a history entry we go one step back in the browser history
     * If not, it will replace the current entry of the browser history with the main route.
     */
    onNavBack: function _onNavBack() {
      const sPreviousHash = History.getInstance().getPreviousHash();
      if (sPreviousHash !== undefined) {
        window.history.go(-1);
      } else {
        this.getRouter().navTo("main", {}, undefined, true);
      }
    },
    getMainView: function _getMainView() {
      return this.getView() || this.viewController.getView();
    },
    onExit: function _onExit() {
      _fragments = {};
    },
    openFragment: async function _openFragment(config) {
      let viewName;
      if (config.name.indexOf(".") > 0) {
        //full path
        viewName = config.name.split(".");
        config.name = config.name.substr(config.name.lastIndexOf(".") + 1);
      } else {
        //current folder
        viewName = this.getMainView().getViewName().split(".");
      }
      viewName.pop();
      const viewPath = viewName.join(".") + ".",
        controllerPath = viewPath.replace("view", "controller"),
        id = this.getMainView().getId() + "--" + config.name;
      if (!_fragments[id]) {
        let newController;
        try {
          newController = await Controller.create({
            name: controllerPath + config.name
          });
        } catch (error) {
          console.log("Dialog without controller. Just continue with the current controller for the dialog");
          // eslint-disable-next-line
          newController = this;
        }
        const newFragment = await Fragment.load({
          id: id,
          name: viewPath + config.name,
          controller: newController
        });
        _fragments[id] = {
          controller: newController,
          fragment: newFragment
        };
        this.getMainView().addDependent(_fragments[id].fragment);
      }
      const closedPromise = new Promise((resolve, reject) => {
        if (_fragments[id].controller && _fragments[id].controller !== this) {
          if ("onBeforeShow" in _fragments[id].controller) {
            _fragments[id].controller.onBeforeShow(this, _fragments[id], resolve, config.data, config.popoverSource);
          }
        }
      });
      if (config.popoverSource) {
        _fragments[id].fragment.openBy(config.popoverSource, false);
      } else {
        _fragments[id].fragment.open();
      }
      return closedPromise; //_fragments[id].fragment;
    },
    showBusyIndicator: function _showBusyIndicator() {
      return BusyIndicator.show(0);
    },
    hideBusyIndicator: function _hideBusyIndicator() {
      return BusyIndicator.hide();
    }
  });
  return BaseController;
});