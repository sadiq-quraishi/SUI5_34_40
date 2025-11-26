sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "com/demo/b70sapui5app34/model/formatter",
        "sap/m/MessageBox",
        "sap/ui/unified/FileUploaderParameter"
    ],
    function (Controller, formatter, MessageBox, FileUploaderParameter) {
        "use strict";

        return Controller.extend("com.demo.b70sapui5app34.controller.View2", {
            f: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("RouteView2").attachPatternMatched(this.onPatternMatched, this);

                this.prjModel = this.getOwnerComponent().getModel("prjModel");
                this.prjModel.setData({
                    aProjects: [
                        // {
                        //     Empid: "",
                        //     Prjcode: "",
                        //     Clientname: "",
                        //     Prjname: "",
                        //     Prjdesc: "",
                        //     TeamSize: 0
                        // }
                    ]
                });

                this.editPrjModel = this.getOwnerComponent().getModel("editPrjModel");
                // this.editPrjModel.setData({
                //     aProjects: []
                // });

            },
            onPatternMatched(oEvent) {

                var empid = oEvent.getParameter("arguments").key
                if (empid === "newemp") {
                    this.mode = "create";
                    this.getView().unbindElement();
                    this.handleBtnVisibility(this.mode);
                } else {
                    this.mode = "display";
                    this.handleBtnVisibility(this.mode);
                    this.getView().bindElement("/EmployeeSet('" + empid + "')");
                }

                this.loadFragment(this.mode);

                // var fragment = loadCorrespondingFrag(empid);
                // this.getView().byId("idPanl").addContent(fragment);
                // this.getView().byId("idPanl").destroyContent();
                // this.getView().byId("idPanl").addContent(this.loadCorrespondingFrag(empid));
            },
            loadFragment(mode) {
                this.getView().byId("idPanl").removeAllContent();
                if (mode === "create" || mode === "edit") {
                    if (mode === "create") {
                        this.cancel = "createCancel";
                    }
                    else {
                        this.cancel = "editCancel";
                    }
                    if (!this.editfrag) {
                        this.editfrag = sap.ui.xmlfragment(this.getView().getId(), "com.demo.b70sapui5app34.view.EmpEdit", this);
                    }
                    this.getView().byId("idPanl").addContent(this.editfrag)
                }
                else if (mode === "display") {
                    if (!this.displayfrag) {
                        this.displayfrag = sap.ui.xmlfragment(this.getView().getId(), "com.demo.b70sapui5app34.view.EmpDisplay", this);
                    }
                    this.getView().byId("idPanl").addContent(this.displayfrag)
                }
            },
            handleBtnVisibility(mode) {
                this.getView().byId("idbtn1").setVisible(false);
                this.getView().byId("idbtn2").setVisible(false);
                this.getView().byId("idbtn3").setVisible(false);
                this.getView().byId("idbtn4").setVisible(false);
                this.getView().byId("idbtn5").setVisible(false);
                if (mode === "create") {
                    this.getView().byId("idbtn4").setVisible(true);
                    this.getView().byId("idbtn5").setVisible(true);
                }
                else if (mode === "display") {
                    this.getView().byId("idbtn1").setVisible(true);
                    this.getView().byId("idbtn2").setVisible(true);
                } else if (mode === "edit") {
                    this.getView().byId("idbtn4").setVisible(true);
                    this.getView().byId("idbtn5").setVisible(true);
                }
            },

            onNavBack() {
                history.go(-1);
            },
            onSave() {
                var empid = this.getView().byId("idIpE1").getValue();
                var name = this.getView().byId("idIpN1").getValue();
                var desig = this.getView().byId("idIpD1").getValue();
                var skill = this.getView().byId("idIpS1").getValue();
                var email = this.getView().byId("idIpEm1").getValue();
                var phone = this.getView().byId("idIpP1").getValue();
                var salary = this.getView().byId("idIpSl1").getValue();
                var doj = this.getView().byId("idIpDo1").getDateValue();
                var status = this.getView().byId("idIpSt1").getValue();
                var rating = this.getView().byId("idIpR1").getValue();

                doj = formatter.formatDateForCnU(doj);

                var oModel = this.getOwnerComponent().getModel();
                var data = {
                    Empid: empid,
                    Name: name,
                    Desig: desig,
                    Skill: skill,
                    Email: email,
                    Phone: phone,
                    Salary: salary,
                    Doj: doj,
                    Status: status,
                    Rating: rating,
                    toProjects: this.prjModel.getData().aProjects
                };

                if (this.mode === "create") {
                    oModel.create("/EmployeeSet", data, {
                        success(req, res) {
                            MessageBox.success("New Employee created successfully");
                        },
                        error(oError) {
                            // MessageBox.error("oops Some error occurred!!");
                            MessageBox.error(JSON.parse(oError.responseText).error.message.value);
                        }
                    });
                }
                else if (this.mode === "edit") {
                    //For single record.
                    // oModel.update("/EmployeeSet('" + empid + "')", data, {
                    //     success(res) {
                    //         MessageBox.success("New Employee updated successfully");
                    //     },
                    //     error(oError) {
                    //         // MessageBox.error("oops Some error occurred!!");
                    //         MessageBox.error(JSON.parse(oError.responseText).error.message.value);
                    //     }
                    //     });

                    //for Multiple records
                    var data = {
                        Empid: empid,
                        Name: name,
                        Desig: desig,
                        Skill: skill,
                        Email: email,
                        Phone: phone,
                        Salary: salary,
                        Doj: doj,
                        Status: status,
                        Rating: rating,
                        toProjects: this.editPrjModel.getData().results
                    };

                    oModel.create("/EmployeeSet", data, {
                        success(res) {
                            MessageBox.success("Employee updated successfully");
                        },
                        error(oError) {
                            // MessageBox.error("oops Some error occurred!!");
                            MessageBox.error(JSON.parse(oError.responseText).error.message.value);
                        }
                    });

                }
            },
            readProjectsOfEmp() {
                var empid = this.getView().getBindingContext().getProperty("Empid");
                var oModel = this.getOwnerComponent().getModel();
                oModel.read("/EmployeeSet('" + empid + "')/toProjects", {
                    success: function (data) {
                        this.editPrjModel.setData(data);
                    }.bind(this),

                    error(oError) {
                        MessageBox.error("Unable to fetch project info");
                    }
                });
            },
            onEdit() {
                this.readProjectsOfEmp();
                this.mode = "edit";
                this.handleBtnVisibility(this.mode);
                this.loadFragment(this.mode);
            },
            onCanc() {
                if (this.cancel === "createCancel") {
                    this.getView().byId("idIpE1").setValue("");
                    this.getView().byId("idIpN1").setValue("");
                    this.getView().byId("idIpD1").setValue("");
                    this.getView().byId("idIpS1").setValue("");
                    this.getView().byId("idIpEm1").setValue("");
                    this.getView().byId("idIpP1").setValue("");
                    this.getView().byId("idIpSl1").setValue("");
                    this.getView().byId("idIpDo1").setDateValue();
                    this.getView().byId("idIpSt1").setValue("");
                    this.getView().byId("idIpR1").setValue(0);

                    this.getView().unbindElement();
                    // this.getView().byId("idPanl").destroyContent();
                    this.mode = "create"
                }
                else if (this.cancel === "editCancel") {
                    this.mode = "display"
                }
                this.handleBtnVisibility(this.mode);
                this.loadFragment(this.mode);
            },
            onDelete() {
                var empid = this.getView().getBindingContext().getProperty("Empid");
                var oModel = this.getOwnerComponent().getModel();

                oModel.remove("/EmployeeSet('" + empid + "')", {
                    success(res) {
                        MessageBox.success("Employee details deleted successfully");
                        // this.getOwnerComponent().getRouter().navTo("RouteView1");
                    },
                    error(oError) {
                        // MessageBox.error("oops Some error occurred!!");
                        MessageBox.error(JSON.parse(oError.responseText).error.message.value);
                    }
                });
                this.getOwnerComponent().getRouter().navTo("RouteView1");
            },
            onAddRow() {
                this.prjModel.getData().aProjects.push(
                    {
                        Empid: "",
                        Prjcode: "",
                        Clientname: "",
                        Prjname: "",
                        Prjdesc: "",
                        Teamsize: "",
                    }
                );
                this.prjModel.refresh(true);
            },
            onDelRow(oEvent) {
                var index = oEvent.getSource().getParent().getBindingContextPath().split("/")[2];
                this.prjModel.getData().aProjects.splice(index, 1);
                this.prjModel.refresh(true);
            },
            onAddRowE() {
                this.editPrjModel.getData().results.push(
                    {
                        Empid: "",
                        Prjcode: "",
                        Clientname: "",
                        Prjname: "",
                        Prjdesc: "",
                        Teamsize: "",
                    }
                );
                this.editPrjModel.refresh(true);
            },
            onDelRowE(oEvent) {
                var index = oEvent.getSource().getParent().getBindingContextPath().split("/")[2];
                this.editPrjModel.getData().results.splice(index, 1);
                this.editPrjModel.refresh(true);
            },
            onChangF(oEvent) {
                this.fileName = oEvent.getParameter("files")[0].name;
                this.fileType = oEvent.getParameter("files")[0].type;
            },
            onPhoto() {
                var oFileupd = this.getView().byId("idFupd");
                var empid = this.getView().byId("idIpE1").getValue();
                var slug = empid + "," + this.fileName;

                //1. add slug parameter
                oFileupd.addHeaderParameter(new FileUploaderParameter({
                    name: "slug",
                    value: slug
                }));

                //2. add the FIle tpye parameter
                oFileupd.addHeaderParameter(new FileUploaderParameter({
                    name: "Content-Type",
                    value: this.fileType
                }));

                //3. add X-CSRF token
                this.getOwnerComponent().getModel().refreshSecurityToken();
                oFileupd.addHeaderParameter(new FileUploaderParameter({
                    name: "x-csrf-token",
                    value: this.getOwnerComponent().getModel().getHeaders()['x-csrf-token']
                }));

                oFileupd.upload();
            },
            onUpldComplete(oEvent) {
                var status = oEvent.getParameter("status");
                if (status === 201 || status === 202 || status === 204) {
                    MessageBox.success("Your Profile Pic uploaded Successfully");
                    // this.getOwnerComponent().getModel().refresh(true);
                }
                else {
                    MessageBox.error("File upload failed, Plz try again");
                }
            },
            onPhotoD() {
                var empid = this.getView().getBindingContext().getProperty("Empid");
                var url = "/sap/opu/odata/sap/ZB70_EMP_SRV/PhotoSet('" + empid + "')/$value"
                sap.m.URLHelper.redirect(url, false);
            },
            onUresumes() {
                var oFileupd = this.getView().byId("idUs");
                var empid = this.getView().byId("idIpE1").getValue();
                var aItems = oFileupd.getIncompleteItems();

                for (var i = 0; i < aItems.length; i++) {
                    var slug = empid + "," + aItems[i].getFileName();

                    //1. add slug parameter
                    var oSlug = new sap.ui.core.Item({
                        key: "SLUG",
                        text: slug
                    });
                    oFileupd.addHeaderField(oSlug);

                    //Step 2 add X-CSRF token
                    this.getOwnerComponent().getModel().refreshSecurityToken();
                    var oXCRFToken = new sap.ui.core.Item({
                        key: "X-CSRF-Token",
                        text: this.getOwnerComponent().getModel().getHeaders()
                    });
                    oFileupd.addHeaderField(oXCRFToken);

                    oFileupd.uploadItem(aItems[i]);
                    oFileupd.removeAllHeaderFields();
                }

            },
            onUpdC(oEvent){
                 var status = oEvent.getParameter("status");
                if (status === 201 || status === 202 || status === 204) {
                    MessageBox.success("Your Resume uploaded Successfully");
                    // this.getOwnerComponent().getModel().refresh(true);
                }
                else {
                    MessageBox.error("File upload failed, Plz try again");
                }  
            }

            // loadCorrespondingFrag(empid) {
            //     this.fragment = undefined;

            //     if (empid === "newemp") {
            //         if (!this.fragment) {

            //             this.fragment = sap.ui.xmlfragment(this.getView().getId(), "com.demo.b70sapui5app34.view.EmpEdit", this);
            //             this.getView().addDependent();
            //         }
            //     } else {
            //         // this.getView().byId("idSF1").bindElement("/EmployeeSet('"+ empid +"')");
            //         this.getView().bindElement("/EmployeeSet('" + empid + "')");
            //         if (!this.fragment) {
            //             this.fragment = sap.ui.xmlfragment(this.getView().getId(), "com.demo.b70sapui5app34.view.EmpDisplay", this);
            //             this.getView().addDependent();
            //         }
            //     }
            //     return this.fragment;
            // }

        });
    }
);